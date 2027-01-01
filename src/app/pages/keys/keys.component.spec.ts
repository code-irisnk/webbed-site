import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TestBed } from '@angular/core/testing';
import { KeysComponent } from './keys.component';

describe('KeysComponent', () => {
  let page: HTMLElement;
  let component: KeysComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [KeysComponent] }).compileComponents();
    const fixture = TestBed.createComponent(KeysComponent);
    await fixture.whenStable();
    component = fixture.componentInstance;
    page = fixture.nativeElement as HTMLElement;
  });

  it('links each SSH key to an existing .pub file under src/app/assets', () => {
    const sshList = page.querySelectorAll('ul.link-list')[1];
    const links = sshList.querySelectorAll<HTMLAnchorElement>('a.u-key');
    expect(links.length).toBe(component.sshKeys.length);

    component.sshKeys.forEach((entry, index) => {
      expect(links[index].getAttribute('href')).toBe(entry.file);
      expect(links[index].textContent?.trim()).toBe('Public Key');
      const diskPath = join(process.cwd(), 'src/app/assets', entry.file);
      expect(readFileSync(diskPath, 'utf8').trim()).toMatch(/^(sk-)?ssh-[a-z0-9-]+(@openssh\.com)? /);
    });
    expect(page.querySelector('code.ssh-key')).toBeNull();
    expect(page.querySelector('button')).toBeNull();
  });

  it('has a single page heading', () => {
    expect(page.querySelectorAll('h1').length).toBe(1);
  });
});
