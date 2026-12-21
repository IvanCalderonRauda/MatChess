import { Component, DestroyRef, HostListener, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-home',
  template: `
    <iframe
      class="home-frame"
      src="/Home.html"
      title="Home"
      #homeFrame
      (load)="onFrameLoad(homeFrame)"
    ></iframe>
  `,
  styles: `
    :host {
      display: block;
      margin: 0;
    }
    .home-frame {
      display: block;
      width: 100%;
      min-height: calc(100vh - 8rem);
      border: 0;
    }
  `,
})
export class Home implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private homeFrame?: HTMLIFrameElement;

  ngOnInit(): void {
    this.route.fragment
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((fragment) => this.scrollToFragment(fragment));
  }

  onFrameLoad(frame: HTMLIFrameElement): void {
    this.homeFrame = frame;
    this.resizeHomeFrame();
    this.scrollToFragment(this.route.snapshot.fragment);
  }

  @HostListener('window:resize')
  private resizeHomeFrame(): void {
    const frame = this.homeFrame;
    const frameDocument = frame?.contentDocument;
    if (!frame || !frameDocument) {
      return;
    }

    const contentHeight = Math.max(
      frameDocument.documentElement.scrollHeight,
      frameDocument.body?.scrollHeight ?? 0,
    );
    frame.style.height = `${contentHeight}px`;
  }

  private scrollToFragment(fragment: string | null): void {
    if (!fragment || !this.homeFrame) {
      return;
    }

    const target = this.homeFrame.contentDocument?.getElementById(fragment);
    if (!target) {
      return;
    }

    const top =
      window.scrollY +
      this.homeFrame.getBoundingClientRect().top +
      target.getBoundingClientRect().top;
    window.scrollTo({ top, behavior: 'smooth' });
  }
}
