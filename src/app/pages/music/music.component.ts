import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { Release, TRACKS } from '../../services/discography';

@Component({
  selector: 'app-music',
  imports: [DatePipe],
  templateUrl: './music.component.html',
  styleUrls: ['./music.component.scss'],
})
export class MusicComponent {
  readonly featuredTrackUrl = 'https://song.link/umangel';
  readonly featuredTrack: Release | undefined = TRACKS.find((track) => track.slug === 'unmastered-angel-2');
}
