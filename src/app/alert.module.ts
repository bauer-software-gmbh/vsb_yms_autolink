import { AlertComponent } from './vsb-components/AlertComponent/alert.component';
import { CommonModule } from '@angular/common';
import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core';

@NgModule({
  imports: [CommonModule],
  declarations: [AlertComponent],
  exports: [AlertComponent],
  schemas: [NO_ERRORS_SCHEMA]
})

export class AlertModule {

  static forRoot() {
    return {
      ngModule: AlertModule,
      providers: [],
    };
  }
} 