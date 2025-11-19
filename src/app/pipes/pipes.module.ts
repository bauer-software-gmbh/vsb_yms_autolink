import { FilterPipeSchadensarten } from './filter.schadensart.pipe';
import { FilterPipeSchadensbereiche } from './filter.schadensbereiche.pipe';
import { NgModule } from '@angular/core';
import { SafeHtmlPipe } from './safe-html/safe-html';
@NgModule({
	declarations: [SafeHtmlPipe, FilterPipeSchadensbereiche, FilterPipeSchadensarten],
	imports: [],
	exports: [SafeHtmlPipe, FilterPipeSchadensbereiche, FilterPipeSchadensarten]
})
export class PipesModule {}
