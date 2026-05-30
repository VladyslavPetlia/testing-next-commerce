import { cacheLife, cacheTag } from "next/cache";
import { SHOPIFY_GRAPHQL_API_ENDPOINT, TAGS } from "../constants";
import { isShopifyError } from "../type-guards";
import { ensureStartsWith } from "../utils";
import { Connection, Menu, ShopifyMenuOperation } from "./types";
import { getMenuQuery } from "./queries/menu";

const domain = process.env.SHOPIFY_STORE_DOMAIN
  ? ensureStartsWith(process.env.SHOPIFY_STORE_DOMAIN, "https://")
  : "";
const endpoint = domain ? `${domain}${SHOPIFY_GRAPHQL_API_ENDPOINT}` : "";
const key = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN!;

type ExtractVariables<T> = T extends {variables: object}
  ? T["variables"]
  : never

export async function shopifyFetch<T>({
  headers,
  query,
  variables,
}: {
  headers?: HeadersInit;
  query: string;
  variables?: ExtractVariables<T>;
}): Promise<{status: number; body: T} | never>{
  try{
    if(!endpoint){
      throw new Error("SHOPIFY_STORE_DOMAIN environment variable is not set");
    }

    const result = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": key,
        ...headers,
      },
      body: JSON.stringify({
        ...(query && {query}),
        ...(variables && {variables}),
      }),
    });

    const body = await result.json();

    if(body.errors){
      throw body.errors[0];
    }

    return {
      status: result.status,
      body,
    };
  }catch(e){
    if(isShopifyError(e)){
      throw{
        cause: e.cause?.toString() || "unknown",
        starus: e.status || 500,
        query,
      };
    }

    throw{
      error: e,
      query,
    };
  }
}

const removeEdgesAndNodes = <T>(array: Connection<T>): T[] => {
  return array.edges.map((edge) => edge?.node)
}

export async function getMenu(handle: string): Promise<Menu[]>{
  "use cache";
  cacheTag(TAGS.collections);
  cacheLife("days");

  if(!endpoint){
    console.log(`Skipping getMenu for '${handle}' - Shopify not configured`);
    return [];
  }

  const res = await shopifyFetch<ShopifyMenuOperation>({
    query: getMenuQuery,
    variables: {
      handle,
    },
  });

  return (
    res.body?.data?.menu?.items.map((item: {title: string; url: string}) => ({
      title: item.title,
      path: item.url
        .replace(domain, "")
        .replace("/collections", "/search")
        .replace("/pages", ""),
    })) || []
  )
}