import { GlobalService } from './../vsb-providers/global.service';
import { Component, AfterViewInit, ViewEncapsulation } from '@angular/core';
import {Helpers} from "../helpers";

@Component({
  selector: '.page-wrapper',
  templateUrl: './layout.vorschau.component.html',
  encapsulation: ViewEncapsulation.None,
})

export class LayoutVorschauComponent implements AfterViewInit {

	constructor(public globalService : GlobalService) { }


  ngAfterViewInit() {

    // initialize layout: handlers, menu ...
 //   Helpers.initLayout();

  }

}
