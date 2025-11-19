import { TranslateModule } from '@ngx-translate/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ChartModule } from 'angular2-chartjs';
import { PipesModule } from './../pipes/pipes.module';
import { CommonModule } from '@angular/common';
import { ToastaModule } from 'ngx-toasta';
import { AlertModule } from './../alert.module';
import { RouterModule } from '@angular/router';
import { MbscRangeModule, MbscCalendarModule, MbscFormsModule, MbscDatetimeModule, MbscModule, MbscSelectModule } from '@mobiscroll/angular';
import { AppFooter } from './app-footer/app-footer.component';
import { AppHeaderMobil } from './app-header-mobil/app-header.component';
import { AppHeader } from './app-header/app-header.component';
import { LayoutMobilComponent } from './layout.mobil.component';
import { LayoutVorschauComponent } from './layout.vorschau.component';
import { LayoutComponent } from './layout.component';
import { NgModule } from "@angular/core";
import { NgxLoadingSpinnerModule } from '@k-adam/ngx-loading-spinner';
import { DragDropModule } from '@angular/cdk/drag-drop';

@NgModule({
	declarations: [
		LayoutComponent,
		LayoutVorschauComponent,
		LayoutMobilComponent,
		AppHeader,
		AppHeaderMobil,
		AppFooter,
	],
	exports: [
		LayoutComponent,
		LayoutVorschauComponent,
		LayoutMobilComponent,
		AppHeader,
		AppHeaderMobil,
		AppFooter
	],
	imports: [
		MbscRangeModule,
		MbscCalendarModule,
		RouterModule,
		AlertModule,
		ToastaModule.forRoot(),
		NgxLoadingSpinnerModule.forRoot(),
		CommonModule,
		PipesModule,
		TranslateModule,
		ChartModule,
		FormsModule,
		ReactiveFormsModule,
		MbscFormsModule, MbscModule, MbscRangeModule, DragDropModule, MbscCalendarModule, MbscDatetimeModule, MbscSelectModule, TranslateModule,

	]
})
export class LayoutModule {
}
