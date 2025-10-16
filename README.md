# MMM-Bensinpriser-Swe
MMM-Bensinpriser-Swe is a MagicMirror² module that displays fuel prices for your chosen gas stations in Sweden.

![Screenshot](screenshot.png)

## Installation
1. Clone the MMM-Bensinpriser-Swe repository into the `modules` directory of your MagicMirror²:
   ```shell
   cd ~/MagicMirror/modules
   git clone https://github.com/OsamaB/MMM-Bensinpriser-Swe.git
   ```

## Configuration
To use MMM-Bensinpriser-Swe, add it to the `modules` array in the `config/config.js` file of your MagicMirror installation:
```javascript
{
  module: "MMM-Bensinpriser-Swe",
  position: "bottom_left",
  config: {
    county: "stockholms-lan",
    stationNames: ["Circle_K"], // Ex. ["Circle_K", "OKQ8", "Preem", "Tanka", "Ingo", "St1"]
    municipalities: ["Botkyrka"], // Ex. ["Botkyrka", "Ekero", "Haninge", "Norrtalje", "DalsEd"]
    addresses: ["Nynasvagen_5"], // Ex. ["Rallarvagen_2", "Luffarbacken", "Klintsundet", "Afrodites_Vag_1"]
    updateInterval: 6, // Update interval in hours (default 6 hours)
    fuelTypes: ["98", "etanol"], // Ex. ["95", "98", "diesel", "etanol"]
    decimalSeparator: ".", // You can set it to "." or ","
    currency: ";-"
  }
},
```

## Usage
The module will display a table with fuel prices for the nearest gas stations based on the specified coordinates. The table will update at the configured interval.

The language is set by the global `language` field in your config.js. (nb or en)

## Dependencies
* MagicMirror² (not tested on versions below 2.12.0)
* API from [henrikhjelm.se](https://www.henrikhjelm.se/api/getdata.php)

## License
MMM-Keypress is licensed under the [MIT License](LICENSE).
The MIT License (MIT)
