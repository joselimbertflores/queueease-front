import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import videojs from 'video.js';
import Player from 'video.js/dist/types/player';

@Component({
  selector: 'live',
  standalone: true,
  imports: [CommonModule],
  template: ` <video #target class="w-full h-full" [volume]="0.1" preload="none"></video> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LiveComponent implements OnInit, OnDestroy {
  url = input.required<string>();
  @ViewChild('target', { static: true }) target: ElementRef | undefined;

  constructor(private elementRef: ElementRef) {}

  player?: Player;

  ngOnInit(): void {
    this.player = videojs(
      this.target?.nativeElement,
      {
        // fluid: true,
        controls: true,
        autoplay: true,
        preload: 'auto',
        liveui: true,
        sources: [
          {
            src: this.url(), // URL del stream HLS desde tu Node Media Server
            type: 'application/x-mpegURL',
          },
        ],
      },
    );
  }
  ngOnDestroy(): void {
    if (this.player) {
      this.player.dispose();
    }
  }
}
