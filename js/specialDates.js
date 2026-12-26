// Dates that move from year to year, which the fixed month/day tables cannot hold.

import { Calendar } from './engine/android.js';

/**
 * Chinese New Year, as month * 100 + day, by year. Up to 2026 it is the list of the original
 * theme (which simply stopped there); the following years continue it.
 */
const CHINESE_NEW_YEAR = {
    2007: 218, 2008: 207, 2009: 126, 2010: 215, 2011: 203, 2012: 123, 2013: 210, 2014: 131,
    2015: 219, 2016: 208, 2017: 128, 2018: 216, 2019: 205, 2020: 125, 2021: 212, 2022: 201,
    2023: 122, 2024: 210, 2025: 129, 2026: 217, 2027: 206, 2028: 126, 2029: 213, 2030: 203,
    2031: 123, 2032: 211, 2033: 131, 2034: 219, 2035: 208, 2036: 128, 2037: 215, 2038: 204,
    2039: 124, 2040: 212,
};

export function isChineseNewYear(calendar) {
    const date = (calendar.get(Calendar.MONTH) + 1) * 100 + calendar.get(Calendar.DAY_OF_MONTH);
    return CHINESE_NEW_YEAR[calendar.get(Calendar.YEAR)] === date;
}
