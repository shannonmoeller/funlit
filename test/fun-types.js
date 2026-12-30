import { define, attr, prop, html } from '../funlit.js';

define('fun-types', (host) => {
  attr(host, 'foo', 123);
  prop(host, 'bar', 'abc');

  console.log(host.foo, 123, host.foo === 123);
  console.log(host.bar, 'abc', host.bar === 'abc');

  host.addEventListener('adopt', console.log);
  host.addEventListener('connect', console.log);
  host.addEventListener('update', console.log);
  host.addEventListener('disconnect', console.log);

  return () => html`
    <div>foo: ${host.foo}</div>
    <div>bar: ${host.bar}</div>
  `;
});

const a = document.createElement('fun-types');

console.log(a.foo);
console.log(a.bar);
console.log(a.update);
