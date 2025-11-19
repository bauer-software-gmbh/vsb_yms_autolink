
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'schadensbereicheFilter' })
export class FilterPipeSchadensbereiche implements PipeTransform {
  /**
   * Transform
   *
   * @param {any[]} items
   * @param {string} searchText
   * @returns {any[]}
   */
  transform(items: any[], searchText: string): any[] {
    if (!items) {
      return [];
    }


    if (!searchText)
    {
      return [];
    }

    if (!/\d/.test(searchText))
    {
      if (searchText.length <= 3)
      {
        return [];
      }
    }

    searchText = searchText.toLocaleLowerCase();

   return items.filter(function (data) {
      //  return zone.toLowerCase().includes(val.toLowerCase());
      return data[0].toLowerCase().indexOf(searchText) !== -1 ||
      data[2].toLowerCase().indexOf(searchText) !== -1 
 
    });

  }
}