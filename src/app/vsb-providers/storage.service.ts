import {LocalStorageService} from 'ngx-webstorage';
import { Injectable } from '@angular/core';

@Injectable()
export class StorageService {

 constructor(private localStorage : LocalStorageService) {}


  setItem(key, value) 
  {
    this.localStorage.store(key, value);
  }

  deleteItem(key) 
  {
    this.localStorage.clear(key);
  }

  clearStorage()
  {
    alert("clearStorage 33");
    this.localStorage.clear(); 
  }

   getItem(key)
  {
    return this.localStorage.retrieve(key);
   
}
}

/*
READING DATA

this.localStorage.getItem(key).subscribe((key) => {

});



*/