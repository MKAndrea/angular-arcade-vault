import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';

@Directive({
  selector: '[appAuraEpica]',
})
export class AuraEpicaDirective {
  appAuraEpica = input<boolean>(false);
  private readonly el = inject(ElementRef<HTMLElement>);

  @HostListener('mouseenter')
  onMouseEnter() {
    this.el.nativeElement.style.transform = 'translateY(-6px) scale(1.01)';
    this.el.nativeElement.style.transition = 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
    this.el.nativeElement.style.boxShadow = this.appAuraEpica()
      ? '0 20px 35px -8px rgba(245, 158, 11, 0.35), 0 0 20px -4px rgba(245, 158, 11, 0.2)'
      : '0 20px 35px -8px rgba(124, 58, 237, 0.35), 0 0 20px -4px rgba(124, 58, 237, 0.2)';
    this.el.nativeElement.style.borderColor = this.appAuraEpica() ? '#f59e0b' : '#7c3aed';
  }

  @HostListener('mouseleave')
  onMouseLeave() {
    this.el.nativeElement.style.transform = 'translateY(0) scale(1)';
    this.el.nativeElement.style.boxShadow = '';
    this.el.nativeElement.style.borderColor = '';
  }
}
