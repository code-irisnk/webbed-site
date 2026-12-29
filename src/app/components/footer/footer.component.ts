import { Component, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-footer-component',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
})
export class FooterComponent {
  readonly theme = inject(ThemeService);
  commitSha: string = environment.commitSha;
  commitShaFull: string = environment.commitShaFull;
}
