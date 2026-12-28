/** Text made safe to put in markup. Every label goes through this, since labels are often what somebody typed. */
export declare const esc: (text: any) => string;
/** Adds CSS to a page or a shadow root by script. A page may refuse a `<style>` and still allow this, as Pi Roam's does. */
export declare function sheet(at: any, css: any): void;
/** Gives each element the style its `data-css` names. Markup of ours never has `style="…"`, for the same reason. */
export declare function dress(root: any): any;
/** Gives a page, or a shadow root, one copy of a component's CSS. */
export declare function style(host: any, name: any, css: any): void;
/** Everything a component starts, so that ending it leaves nothing behind.
 * `scope.el` is the component's own element, put into `host`. */
export declare function scope(host: any, name: any, css: any, tag?: string): {
    el: HTMLElement;
    signal: AbortSignal;
    on: (target: any, type: any, run: any, options: any) => any;
    /** Runs now and whenever `target` changes size. */
    resize: (target: any, run: any) => void;
    /** Says whether `target` is on screen, so what never rests can rest when nobody sees it. */
    seen: (target: any, run: any) => void;
    after(ms: any, run: any): number;
    /** A function that puts `frame` on the clock. `frame(dt)` stays there for as long as it returns true. */
    clock(frame: any): () => void;
    end(): void;
};
