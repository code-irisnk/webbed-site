import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ShortLinkComponent } from '../../short-link.component';

@Component({
  selector: 'app-post-favorite-albums',
  templateUrl: './favorite-albums.component.html',
  styleUrl: './favorite-albums.component.scss',
  standalone: true,
  imports: [ShortLinkComponent, RouterLink],
})
export class FavoriteAlbumsPostComponent {}
