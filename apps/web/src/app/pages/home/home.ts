import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: `
    <iframe
      class="home-frame"
      src="/Home.html"
      title="Home"
    ></iframe>
  `,
  styles: `
    :host {
      display: block;
      height: 100vh;
      margin: 0;
    }
    .home-frame {
      display: block;
      width: 100%;
      height: 100%;
      border: 0;
    }
  `,
})
export class Home {}
