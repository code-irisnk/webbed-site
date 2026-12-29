import { Component, signal } from '@angular/core';
import badgesData from '../../assets/88x31.json'; // relative path to TS file... why are you like this javascript????

interface Badge {
  href?: string;
  src: string;
  alt: string;
}

const SELF_BADGE_SRC = '/88x31/irisnk.png';
const LINK_BACK_SNIPPET =
  '<a href="https://irisnk.me/"><img src="https://irisnk.me/88x31/irisnk.png" alt="irisnk" width="88" height="31"></a>';

@Component({
  selector: 'app-eighty-eight',
  standalone: true,
  templateUrl: './eighty-eight.component.html',
  styleUrls: ['./eighty-eight.component.scss'],
})
export class EightyEightComponent {
  readonly badges: Badge[] = badgesData;
  readonly copied = signal(false);
  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  isSelfBadge(badge: Badge): boolean {
    return badge.src === SELF_BADGE_SRC;
  }

  async copyLinkBack(event: Event): Promise<void> {
    event.preventDefault();
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      return;
    }
    try {
      await navigator.clipboard.writeText(LINK_BACK_SNIPPET);
      this.copied.set(true);
      if (this.copyTimer) {
        clearTimeout(this.copyTimer);
      }
      this.copyTimer = setTimeout(() => {
        this.copied.set(false);
      }, 1500);
    } catch {
      this.copied.set(false);
    }
  }
}
