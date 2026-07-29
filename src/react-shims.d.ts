declare module 'react' {
  const React: any;
  export default React;
  export const useState: any;
  export const useEffect: any;
  export const useMemo: any;
  export const useCallback: any;
  export const useRef: any;
  export const createContext: any;
  export type ReactNode = any;
  export type FC<P = {}> = any;
  export type ComponentType<P = {}> = any;
  export type PropsWithChildren<P> = P & { children?: ReactNode };
  export interface FormEvent<T = Element> {
    target: any;
    currentTarget: any;
    preventDefault(): void;
  }
}

declare module 'react/jsx-runtime' {
  export const jsx: any;
  export const jsxs: any;
  export const Fragment: any;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}
