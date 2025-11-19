import { Dashboard4Component } from './app/pages/dashboard-4/dashboard-4.component';
// This file is required by karma.conf.js and loads recursively all the .spec and framework files

import 'zone.js/dist/long-stack-trace-zone';
import 'zone.js/dist/proxy.js';
import 'zone.js/dist/sync-test';
import 'zone.js/dist/jasmine-patch';
import 'zone.js/dist/async-test';
import 'zone.js/dist/fake-async-test';
import { getTestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting
} from '@angular/platform-browser-dynamic/testing';
import { andObservables } from '@angular/router/src/utils/collection';
import { mapChildrenIntoArray } from '@angular/router/src/url_tree';
import { htmlAstToRender3Ast } from '@angular/compiler/src/render3/r3_template_transform';
import { randomBytes } from 'crypto';
import { findSafariExecutable } from 'selenium-webdriver/safari';
import { BoundEvent } from '@angular/compiler/src/render3/r3_ast';
import { hostElement, directiveCreate } from '@angular/core/src/render3/instructions';
import { NonNullAssert } from '@angular/compiler';
import { ngDevModeResetPerfCounters } from '@angular/core/src/render3/ng_dev_mode';
import { removeDebugNodeFromIndex } from '@angular/core/src/debug/debug_node';
import { renderDetachView } from '@angular/core/src/view/view_attach';
import { LocalStorage } from 'ngx-webstorage';
import { PassThrough } from 'stream';

// Unfortunately there's no typing for the `__karma__` variable. Just declare it as any.
declare const __karma__: any;
declare const require: any;

// Prevent Karma from running prematurely.
__karma__.loaded = function () {};

// First, initialize the Angular testing environment.
getTestBed().initTestEnvironment(
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting()
);
// Then we find all the tests.
const context = require.context('./', true, /\.spec\.ts$/);
// And load the modules.
context.keys().map(context);
// Finally, start Karma to run the tests.
__karma__.start();

