import { Component, AfterViewInit, ViewEncapsulation } from '@angular/core';
import {Helpers} from "../helpers";

@Component({
  selector: '.page-wrapper',
  templateUrl: './layout.mobil.component.html',
  encapsulation: ViewEncapsulation.None,
})

export class LayoutMobilComponent implements AfterViewInit {

	constructor() { }

  ngAfterViewInit() {

    // initialize layout: handlers, menu ...
 //   Helpers.initLayout();

  }

}
