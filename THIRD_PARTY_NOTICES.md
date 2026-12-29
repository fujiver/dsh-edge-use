# Third-party notices

Parts of the browser interaction code in `extension/controller.js` (drag, hover,
select, upload, wait and dialog handling) are adapted from
[dsh-chrome-bridge](https://github.com/OrderG-X/dsh-chrome-bridge), which is
distributed under the MIT License:

```
MIT License

Copyright (c) 2026 OrderG-X

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Upstream connector

`dsh-edge-use` is an Edge-targeted derivative of
[dsh-chrome-use](https://github.com/tao1020/dsh-chrome-use) v0.33.0 by tao1020,
distributed under the MIT License. The original `LICENSE` and this notice are
retained with the connector and the extension package. The Edge derivative
changes the public package, tool, environment, port, state and UI identities and
uses manual unpacked-extension distribution; it is not published on any browser
add-ons store.
