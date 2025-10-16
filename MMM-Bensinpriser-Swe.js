Module.register("MMM-Bensinpriser-Swe", {
  defaults: {
    apiURL: "https://www.henrikhjelm.se/api/getdata.php",
    county: "stockholms-lan",
    stationNames: ["Ingo"], // Ex. ["Circle_K", "OKQ8", "Preem", "Tanka", "Ingo", "St1"]
    municipalities: ["Danderyd"], // Ex. ["Botkyrka", "Ekero", "Haninge", "Norrtalje"]
    addresses: ["Enebybergsv_14"], // Ex. ["Rallarvagen_2", "Luffarbacken", "Klintsundet", "Afrodites_Vag_1"]
    updateInterval: 6, // Update interval in hours (default 6 hours)
    fuelTypes: ["95", "98", "diesel", "etanol"], // Ex. ["95", "98", "diesel", "etanol"]
    decimalSeparator: ".", // You can set it to "." or ","
    currency: "kr"
  },

  start: function () {
    this.wrapper = document.createElement("div");
    this.wrapper.className = "fuel-price-wrapper";
    this.content = document.createElement("div");
    this.content.className = "fuel-price-content";

    this.wrapper.appendChild(this.content);
    this.loadLanguageJSON(config.language);
    this.loadData();
    this.scheduleUpdate();
  },

  scheduleUpdate: function () {
    const self = this;
    setInterval(function () {
      self.loadData();
    }, this.config.updateInterval * 3600000); // Update interval in hours
  },

  loadData: function () {
    const url = `${this.config.apiURL}?lan=${this.config.county}`;

    const self = this;
    fetch(url)
      .then(response => response.json())
      .then(data => {
        if (!data || data.statusCode === 401) {
          self.content.innerHTML = self.translate("unauthorized");
          return;
        }
        const selectedStations = self.filterStations(data);
        const table = self.createTable(selectedStations);
        self.content.innerHTML = "";
        self.content.appendChild(table);
      })
      .catch(error => {
        console.error("Error fetching data:", error);
        self.content.innerHTML = self.translate("errorFetching");
      });
  },

  filterStations: function (stations) {
    const filteredStations = [];
    this.config.stationNames.forEach(stationName => {
      this.config.municipalities.forEach(municipality => {
        this.config.addresses.forEach(address => {
          this.config.fuelTypes.forEach(fuelType => {
            const county = this.config.county.replaceAll("-", "");
            const formattedStationName = stationName.charAt(0).toUpperCase() + stationName.slice(1);
            const formattedMunicipality = municipality.charAt(0).toUpperCase() + municipality.slice(1);
            const formattedAddress = address.charAt(0).toUpperCase() + address.slice(1);

            const generatedKey = `${county}_${formattedStationName}_${formattedMunicipality}${formattedAddress}__${fuelType}`;

            if (stations[generatedKey]) {
              const foundStation = filteredStations.find(s =>
                s.name === formattedStationName &&
                s.address === formattedAddress
              );

              if (foundStation) {
                foundStation.prices.push(
                  { [fuelType]: stations[generatedKey] }
                );
              }
              else {
                filteredStations.push({
                  name: formattedStationName,
                  address: formattedAddress,
                  municipality: formattedMunicipality,
                  prices: [{ [fuelType]: stations[generatedKey] }]
                });
              }
            };
          });
        });
      });
    });

    return filteredStations;
  },

  createTable: function (stations) {
    const self = this;
    const table = document.createElement("table");
    table.className = "fuel-price-table";

    const headerRow = document.createElement("tr");
    headerRow.innerHTML = `<th></th><th>${self.translate("stationHeader")}</th>${this.config.fuelTypes.map(type => `<th>${type}</th>`).join("")}`;
    table.appendChild(headerRow);

    updates = [];
    for (const station of stations) {
      const stationRow = document.createElement("tr");
      stationRow.innerHTML = `<td><img class="station-icon" src="${station.pictureUrl}"></td><td>${station.name}</td>${this.config.fuelTypes.map(type => this.getPriceCell(station, type)).join("")}`;
      table.appendChild(stationRow);

      updates.push(new Date(station.lastUpdated));
    }

    const wrapper = document.createElement("div");
    wrapper.appendChild(table);
    const lastUpdate = document.createElement("p");
    lastUpdate.className = "fuel-last-updated";


    const seconds = Math.floor((new Date() - new Date(Math.min.apply(null, updates))));
    // If time is more than 30 minutes, show hours
    if (seconds > 1800000) {
      lastUpdate.innerHTML = self.translate("stationHeader", Math.round(seconds / 3600000));
    } else {
      lastUpdate.innerHTML = self.translate("justUpdated");
    }

    wrapper.appendChild(lastUpdate);

    return wrapper;
  },

  getPriceCell: function (station, type) {
    const fuelPrice = station.prices[type];
    const decimalSeparator = this.config.decimalSeparator; // Get the configured decimal separator
    const currency = this.config.currency; // Get the configured currency
    const priceFormatted = fuelPrice ? `${fuelPrice.toFixed(2).replace(".", decimalSeparator)} ${currency}` : "";
    return `<td>${priceFormatted}</td>`;
  },

  loadLanguageJSON: function (language) {
    const self = this;
    const file = this.file(`translations/${language}.json`);
    const xhr = new XMLHttpRequest();
    xhr.overrideMimeType("application/json");
    xhr.open("GET", file, true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState === 4 && xhr.status === 200) {
        self.translateJSON = JSON.parse(xhr.responseText);
      }
    };
    xhr.send(null);
  },

  translate: function (key, value) {
    if (this.translateJSON && this.translateJSON[key]) {
      if (value) return this.translateJSON[key].replace("[value]", value);
      return this.translateJSON[key];
    }
    return key;
  },

  getStyles: function () {
    return ["MMM-Bensinpriser-Swe.css"]; // Add your CSS file
  },

  getDom: function () {
    return this.wrapper;
  },

});