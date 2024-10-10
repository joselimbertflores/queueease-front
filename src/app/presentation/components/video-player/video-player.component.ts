import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  effect,
  inject,
  input,
  model,
  viewChild,
} from '@angular/core';
import { AnnouncementService } from '../../services';
import { SecureUrlPipe } from '../../pipes/secure-url.pipe';
import { LiveComponent } from '../live/live.component';

@Component({
  selector: 'video-player',
  standalone: true,
  imports: [CommonModule, SecureUrlPipe, LiveComponent],
  templateUrl: './video-player.component.html',
  styleUrl: './video-player.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoPlayerComponent implements OnInit {
  private annoncementService = inject(AnnouncementService);
  private destroyRef = inject(DestroyRef);

  urls = input.required<string[]>();
  alertVideoUrl = model<string | null>(null);

  index: number = 0;
  videoElementRef = viewChild.required<ElementRef<HTMLVideoElement>>('player');

  constructor() {
    effect(() => {
      if (this.alertVideoUrl()) return;
      this._loadVideo();
    });
  }

  ngOnInit(): void {
    this._listenConnections();
  }

  playNext() {
    this.index++;
    if (this.index === this.urls().length) this.index = 0;
    this._loadVideo();
  }

  private _loadVideo() {
    this.videoElementRef().nativeElement.src = this.urls()[this.index];
    this.videoElementRef().nativeElement.autoplay = true;
    const promise = this.videoElementRef().nativeElement.play();
    promise
      .then((_) => {
        // Autoplay started!
      })
      .catch((error) => {
        console.log(error);
      });
  }

  private _listenConnections() {
    this.annoncementService
      .listenVideoAnnounces()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        this.alertVideoUrl.set(data.url);
      });
  }
  onVideoError(event: Event) {
    const videoElement = event.target as HTMLVideoElement;
    const error = videoElement.error;

    if (error) {
      switch (error.code) {
        case error.MEDIA_ERR_ABORTED:
          console.error('Video loading aborted.');
          break;
        case error.MEDIA_ERR_NETWORK:
          console.error('A network error caused the video download to fail.');
          break;
        case error.MEDIA_ERR_DECODE:
          console.error(
            'The video playback was aborted due to a decoding error.'
          );
          break;
        case error.MEDIA_ERR_SRC_NOT_SUPPORTED:
          console.error(
            'The video format is not supported or the source is missing.'
          );
          break;
        default:
          console.error('An unknown error occurred.', error);
          break;
      }
      // Otras acciones como saltar al siguiente video
      this.playNext();
    }
  }
}
