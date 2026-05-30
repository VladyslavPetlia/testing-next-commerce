export type Maybe<T> = T | null;

export type Connection<T> = {
  edges: Array<Edge<T>>;
}

export type Edge<T> = {
  node: T;
}

export type Menu = {
  title: string;
  path: string;
}

export type ShopifyMenuOperation = {
  data: {
    menu?: {
      items: {
        title: string;
        url: string;
      }[];
    };
  };
  variables: {
    handle: string;
  };
};