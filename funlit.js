/*!
 * @license
 * Copyright (c) 2027 Shannon Moeller
 * SPDX-License-Identifier: MIT
 * https://github.com/shannonmoeller/funlit
 */

import { html, svg, nothing, render } from 'lit-html';

export {
  html,
  svg,
  nothing,
  defineElement as define,
  defineFormElement as defineForm,
  defineAttribute as attr,
  defineProperty as prop,
};

/**
 * @import { TemplateResult } from 'lit-html'
 */

/**
 * @typedef {(host: FunlitElement) => Render | null | undefined | void} Init
 */

/**
 * @typedef {() => TemplateResult | null | undefined | void} Render
 */

export class FunlitElement extends HTMLElement {
  /** @type {Init | null} */
  #init = null;

  /** @type {boolean} */
  #isInitialized = false;

  /** @type {Render | null} */
  #render = null;

  /** @type {Promise<void> | null} */
  updateComplete = null;

  /**
   * @param {Init} init
   */
  constructor(init) {
    super();
    this.#init = init;
  }

  adoptedCallback() {
    this.dispatchEvent(new CustomEvent('adopt'));
  }

  connectedCallback() {
    if (!this.isConnected) return;

    if (!this.#isInitialized) {
      this.#render = this.#init?.(this) ?? null;
      this.#isInitialized = true;
    }

    this.update();
    this.dispatchEvent(new CustomEvent('connect'));
  }

  connectedMoveCallback() {
    this.dispatchEvent(new CustomEvent('connectmove'));
  }

  disconnectedCallback() {
    if (this.isConnected) return;

    this.dispatchEvent(new CustomEvent('disconnect'));
  }

  update = () => {
    return (this.updateComplete ??= Promise.resolve().then(() => {
      this.dispatchEvent(new CustomEvent('update'));
      this.updateComplete = null;

      const result = this.#render?.();

      if (result !== undefined) {
        render(result, this.shadowRoot || this);
      }
    }));
  };
}

export class FunlitFormElement extends FunlitElement {
  static formAssociated = true;

  /**
   * @param {HTMLFormElement} form
   */
  formAssociatedCallback(form) {
    this.dispatchEvent(
      new CustomEvent('formassociate', {
        detail: { form },
      }),
    );
  }

  formResetCallback() {
    this.dispatchEvent(new CustomEvent('formreset'));
  }

  /**
   * @param {boolean} disabled
   */
  formDisabledCallback(disabled) {
    if (disabled) {
      this.dispatchEvent(new CustomEvent('formdisable'));
    } else {
      this.dispatchEvent(new CustomEvent('formenable'));
    }
  }

  /**
   * @param {string | File | FormData | undefined} state
   * @param {string} reason
   */
  formStateRestoreCallback(state, reason) {
    this.dispatchEvent(
      new CustomEvent('formstaterestore', {
        detail: { state, reason },
      }),
    );
  }
}

/**
 * @param {string} tagName
 * @param {Init} init
 * @returns {{ new(): FunlitElement }}
 */
export function defineElement(tagName, init, options = {}) {
  class CustomFunlitElement extends FunlitElement {
    constructor() {
      super(/** @type {Init} */ (init));
    }
  }

  Object.defineProperty(CustomFunlitElement, 'name', {
    value: tagName,
  });

  customElements.define(tagName, CustomFunlitElement);

  return CustomFunlitElement;
}

/**
 * @param {string} tagName
 * @param {Init} init
 * @returns {{ new(): FunlitFormElement }}
 */
export function defineFormElement(tagName, init, options = {}) {
  class CustomFunlitFormElement extends FunlitFormElement {
    constructor() {
      super(/** @type {Init} */ (init));
    }
  }

  Object.defineProperty(CustomFunlitFormElement, 'name', {
    value: tagName,
  });

  customElements.define(tagName, CustomFunlitFormElement);

  return CustomFunlitFormElement;
}

/**
 * @template {FunlitElement} T
 * @template {string} K
 * @template V
 * @param {T} host
 * @param {K} key
 * @param {V} value
 * @param {{
 *   attribute?: string;
 *   boolean?: boolean;
 *   parse?: (value: string) => V;
 * }} options
 * @returns {asserts host is T & { [P in K]: V }}
 */
export function defineAttribute(host, key, value, options = {}) {
  const {
    attribute = hyphenify(key),
    boolean = typeof value === 'boolean',
    parse = typeof value === 'number' ? Number : String,
  } = options;

  if (host.hasAttribute(attribute)) {
    value = /** @type {V} */ (boolean ? true : parse(host.getAttribute(attribute) ?? ''));
  }

  defineProperty(host, key, value);

  new MutationObserver(() => {
    host[key] = /** @type {typeof host[typeof key]} */ (
      boolean ? host.hasAttribute(attribute) : parse(host.getAttribute(attribute) ?? '')
    );
  }).observe(host, { attributeFilter: [attribute] });
}

/**
 * @template {FunlitElement} T
 * @template {string} K
 * @template V
 * @param {T} host
 * @param {K} key
 * @param {V} value
 * @returns {asserts host is T & { [P in K]: V }}
 */
export function defineProperty(host, key, value) {
  if (key in host) {
    value = /** @type {V} */ (host[/** @type {keyof T} */ (key)]);
  }

  Object.defineProperty(host, key, {
    configurable: false,
    enumerable: true,
    get() {
      return value;
    },
    set(next) {
      if (next === value) return;

      value = next;
      host.update();
    },
  });
}

/**
 * @param {string | null | undefined} value
 */
function hyphenify(value) {
  return value?.replace(/[A-Z]/g, (a) => `-${a.toLowerCase()}`) ?? '';
}
