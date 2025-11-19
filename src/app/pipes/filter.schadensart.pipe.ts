
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'schadensartFilter' })
export class FilterPipeSchadensarten implements PipeTransform {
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
      return items;
    }

    searchText = searchText.toLocaleLowerCase();

   return items.filter(function (data) {
      //  return zone.toLowerCase().includes(val.toLowerCase());
      return data[1].toLowerCase().indexOf(searchText) !== -1     
    });

  }
}