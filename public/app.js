// ── Location Data ─────────────────────────────────────────────────────────────
const LOCATIONS = [
  // Alabama
  { id: 1,   city: "Huntsville",               state: "AL", lat: 34.7193, lng: -86.6719 },
  { id: 2,   city: "Trussville",               state: "AL", lat: 33.6168, lng: -86.6127 },
  // Alaska
  { id: 3,   city: "Anchorage",                state: "AK", lat: 61.1943, lng: -149.8797 },
  { id: 4,   city: "Wasilla",                  state: "AK", lat: 61.5814, lng: -149.4436 },
  // Arizona
  { id: 5,   city: "Avondale",                 state: "AZ", lat: 33.4356, lng: -112.3496 },
  { id: 6,   city: "Casa Grande",              state: "AZ", lat: 32.8795, lng: -111.7574 },
  { id: 7,   city: "Chandler",                 state: "AZ", lat: 33.3062, lng: -111.8413 },
  { id: 8,   city: "Flagstaff",                state: "AZ", lat: 35.2328, lng: -111.6085 },
  { id: 9,   city: "Gilbert",                  state: "AZ", lat: 33.3528, lng: -111.7890 },
  { id: 10,  city: "Goodyear",                 state: "AZ", lat: 33.4353, lng: -112.3773 },
  { id: 11,  city: "Mesa",                     state: "AZ", lat: 33.4152, lng: -111.8315 },
  { id: 12,  city: "Peoria",                   state: "AZ", lat: 33.6608, lng: -112.2374 },
  { id: 13,  city: "Phoenix",                  state: "AZ", lat: 33.6701, lng: -112.0938 },
  { id: 14,  city: "Scottsdale",               state: "AZ", lat: 33.6695, lng: -111.9261 },
  { id: 15,  city: "Surprise",                 state: "AZ", lat: 33.6371, lng: -112.3679 },
  { id: 16,  city: "Tempe",                    state: "AZ", lat: 33.3942, lng: -111.9090 },
  { id: 17,  city: "Tucson (East)",            state: "AZ", lat: 32.2253, lng: -110.7779 },
  { id: 18,  city: "Tucson (North)",           state: "AZ", lat: 32.3265, lng: -110.9610 },
  { id: 19,  city: "Yuma",                     state: "AZ", lat: 32.7253, lng: -114.6244 },
  // California – Southern / Inland Empire
  { id: 20,  city: "Alhambra",                 state: "CA", lat: 34.0953, lng: -118.1270 },
  { id: 21,  city: "Azusa",                    state: "CA", lat: 34.1280, lng: -117.8858 },
  { id: 22,  city: "Baldwin Hills",            state: "CA", lat: 33.9953, lng: -118.3588 },
  { id: 23,  city: "Burbank",                  state: "CA", lat: 34.1808, lng: -118.3090 },
  { id: 24,  city: "Carson",                   state: "CA", lat: 33.8376, lng: -118.2468 },
  { id: 25,  city: "Chula Vista",              state: "CA", lat: 32.6401, lng: -117.0842 },
  { id: 26,  city: "Corona",                   state: "CA", lat: 33.8753, lng: -117.5664 },
  { id: 27,  city: "Culver City",              state: "CA", lat: 34.0195, lng: -118.3962 },
  { id: 28,  city: "Downey",                   state: "CA", lat: 33.9400, lng: -118.1328 },
  { id: 29,  city: "El Cajon",                 state: "CA", lat: 32.7921, lng: -116.9800 },
  { id: 30,  city: "Fontana",                  state: "CA", lat: 34.0922, lng: -117.4350 },
  { id: 31,  city: "Fullerton",                state: "CA", lat: 33.8703, lng: -117.9242 },
  { id: 32,  city: "Garden Grove",             state: "CA", lat: 33.7743, lng: -117.9380 },
  { id: 33,  city: "Glendale",                 state: "CA", lat: 34.1825, lng: -118.2673 },
  { id: 34,  city: "Hawthorne",                state: "CA", lat: 33.9177, lng: -118.3526 },
  { id: 35,  city: "Irvine",                   state: "CA", lat: 33.6846, lng: -117.7846 },
  { id: 36,  city: "La Habra",                 state: "CA", lat: 33.9319, lng: -117.9462 },
  { id: 37,  city: "Lancaster",                state: "CA", lat: 34.6868, lng: -118.1542 },
  { id: 38,  city: "Long Beach",               state: "CA", lat: 33.7701, lng: -118.1937 },
  { id: 39,  city: "Monterey Park",            state: "CA", lat: 34.0625, lng: -118.1228 },
  { id: 40,  city: "Moreno Valley",            state: "CA", lat: 33.9425, lng: -117.2297 },
  { id: 41,  city: "Northridge",               state: "CA", lat: 34.2278, lng: -118.5328 },
  { id: 42,  city: "Ontario",                  state: "CA", lat: 34.0633, lng: -117.6509 },
  { id: 43,  city: "Orange",                   state: "CA", lat: 33.7879, lng: -117.8531 },
  { id: 44,  city: "Palm Desert",              state: "CA", lat: 33.7614, lng: -116.3685 },
  { id: 45,  city: "Pacoima",                  state: "CA", lat: 34.2736, lng: -118.4199 },
  { id: 46,  city: "Rancho Cucamonga",         state: "CA", lat: 34.1064, lng: -117.5931 },
  { id: 47,  city: "Riverside",                state: "CA", lat: 33.9533, lng: -117.3962 },
  { id: 48,  city: "San Bernardino",           state: "CA", lat: 34.1083, lng: -117.2898 },
  { id: 49,  city: "San Diego (Mission Valley)", state: "CA", lat: 32.7674, lng: -117.1553 },
  { id: 50,  city: "San Diego (Morena)",       state: "CA", lat: 32.7590, lng: -117.2037 },
  { id: 51,  city: "San Marcos",               state: "CA", lat: 33.1434, lng: -117.1611 },
  { id: 52,  city: "Santee",                   state: "CA", lat: 32.8328, lng: -117.0442 },
  { id: 53,  city: "Signal Hill",              state: "CA", lat: 33.7995, lng: -118.1672 },
  { id: 54,  city: "Simi Valley",              state: "CA", lat: 34.2694, lng: -118.7815 },
  { id: 55,  city: "Temecula",                 state: "CA", lat: 33.4936, lng: -117.1484 },
  { id: 56,  city: "Thousand Oaks",            state: "CA", lat: 34.1705, lng: -118.8376 },
  { id: 57,  city: "Torrance",                 state: "CA", lat: 33.8497, lng: -118.3523 },
  { id: 58,  city: "Van Nuys",                 state: "CA", lat: 34.2034, lng: -118.4561 },
  { id: 59,  city: "Ventura",                  state: "CA", lat: 34.2746, lng: -119.2290 },
  { id: 60,  city: "West Covina",              state: "CA", lat: 34.0686, lng: -117.9389 },
  { id: 61,  city: "Woodland Hills",           state: "CA", lat: 34.1684, lng: -118.6059 },
  // California – Bay Area
  { id: 62,  city: "Concord",                  state: "CA", lat: 37.9780, lng: -122.0311 },
  { id: 63,  city: "Dublin",                   state: "CA", lat: 37.7160, lng: -121.9358 },
  { id: 64,  city: "Fremont",                  state: "CA", lat: 37.5630, lng: -121.9761 },
  { id: 65,  city: "Hayward",                  state: "CA", lat: 37.6688, lng: -122.0808 },
  { id: 66,  city: "Livermore",                state: "CA", lat: 37.6879, lng: -121.7680 },
  { id: 67,  city: "Mountain View",            state: "CA", lat: 37.4189, lng: -122.0574 },
  { id: 68,  city: "Novato",                   state: "CA", lat: 38.1074, lng: -122.5697 },
  { id: 69,  city: "Richmond",                 state: "CA", lat: 37.9358, lng: -122.3477 },
  { id: 70,  city: "San Francisco",            state: "CA", lat: 37.7081, lng: -122.4099 },
  { id: 71,  city: "San Jose (Almaden)",       state: "CA", lat: 37.2687, lng: -121.8739 },
  { id: 72,  city: "San Jose (Capitol)",       state: "CA", lat: 37.3382, lng: -121.8863 },
  { id: 73,  city: "San Mateo",                state: "CA", lat: 37.5630, lng: -122.2913 },
  { id: 74,  city: "Santa Rosa",               state: "CA", lat: 38.4404, lng: -122.7141 },
  { id: 75,  city: "South San Francisco",      state: "CA", lat: 37.6546, lng: -122.4077 },
  { id: 76,  city: "Sunnyvale",                state: "CA", lat: 37.3688, lng: -122.0363 },
  { id: 77,  city: "Union City",               state: "CA", lat: 37.5857, lng: -122.0441 },
  { id: 78,  city: "Vacaville",                state: "CA", lat: 38.3566, lng: -121.9877 },
  { id: 79,  city: "Walnut Creek",             state: "CA", lat: 37.9053, lng: -122.0444 },
  // California – Sacramento
  { id: 80,  city: "Citrus Heights",           state: "CA", lat: 38.6963, lng: -121.3782 },
  { id: 81,  city: "Elk Grove",                state: "CA", lat: 38.4088, lng: -121.3716 },
  { id: 82,  city: "Folsom",                   state: "CA", lat: 38.6780, lng: -121.1762 },
  { id: 83,  city: "Rancho Cordova",           state: "CA", lat: 38.5891, lng: -121.3028 },
  { id: 84,  city: "Roseville",                state: "CA", lat: 38.7521, lng: -121.2880 },
  { id: 85,  city: "Sacramento",               state: "CA", lat: 38.5816, lng: -121.4944 },
  // California – Central Valley & others
  { id: 86,  city: "Bakersfield",              state: "CA", lat: 35.3733, lng: -119.0187 },
  { id: 87,  city: "Chico",                    state: "CA", lat: 39.7285, lng: -121.8375 },
  { id: 88,  city: "Clovis",                   state: "CA", lat: 36.8252, lng: -119.7029 },
  { id: 89,  city: "Fresno",                   state: "CA", lat: 36.7378, lng: -119.7871 },
  { id: 90,  city: "Modesto",                  state: "CA", lat: 37.6391, lng: -120.9969 },
  { id: 91,  city: "Oxnard",                   state: "CA", lat: 34.1975, lng: -119.1771 },
  { id: 92,  city: "Redding",                  state: "CA", lat: 40.5865, lng: -122.3917 },
  { id: 93,  city: "Salinas",                  state: "CA", lat: 36.6777, lng: -121.6555 },
  { id: 94,  city: "San Luis Obispo",          state: "CA", lat: 35.2828, lng: -120.6596 },
  { id: 95,  city: "Santa Barbara",            state: "CA", lat: 34.4208, lng: -119.6982 },
  { id: 96,  city: "Stockton",                 state: "CA", lat: 37.9577, lng: -121.2908 },
  { id: 97,  city: "Visalia",                  state: "CA", lat: 36.3302, lng: -119.2921 },
  // Colorado
  { id: 98,  city: "Arvada",                   state: "CO", lat: 39.8028, lng: -105.0875 },
  { id: 99,  city: "Aurora",                   state: "CO", lat: 39.7294, lng: -104.6819 },
  { id: 100, city: "Colorado Springs",         state: "CO", lat: 38.8839, lng: -104.7214 },
  { id: 101, city: "Fort Collins",             state: "CO", lat: 40.5853, lng: -105.0844 },
  { id: 102, city: "Lakewood",                 state: "CO", lat: 39.7143, lng: -105.1099 },
  { id: 103, city: "Littleton",                state: "CO", lat: 39.5997, lng: -105.0162 },
  { id: 104, city: "Loveland",                 state: "CO", lat: 40.3978, lng: -105.0749 },
  { id: 105, city: "Thornton",                 state: "CO", lat: 39.9716, lng: -104.9719 },
  { id: 106, city: "Westminster",              state: "CO", lat: 39.8714, lng: -105.0372 },
  // Connecticut
  { id: 107, city: "Manchester",               state: "CT", lat: 41.7759, lng: -72.5215 },
  { id: 108, city: "Milford",                  state: "CT", lat: 41.2228, lng: -73.0567 },
  { id: 109, city: "Norwalk",                  state: "CT", lat: 41.1177, lng: -73.4074 },
  { id: 110, city: "Waterbury",                state: "CT", lat: 41.5582, lng: -73.0515 },
  { id: 111, city: "Wethersfield",             state: "CT", lat: 41.7165, lng: -72.6529 },
  // Delaware
  { id: 112, city: "Newark",                   state: "DE", lat: 39.6837, lng: -75.7497 },
  // Florida
  { id: 113, city: "Boca Raton",               state: "FL", lat: 26.3683, lng: -80.1289 },
  { id: 114, city: "Boynton Beach",            state: "FL", lat: 26.5396, lng: -80.0850 },
  { id: 115, city: "Brandon",                  state: "FL", lat: 27.9378, lng: -82.2859 },
  { id: 116, city: "Clermont",                 state: "FL", lat: 28.5494, lng: -81.7729 },
  { id: 117, city: "Doral",                    state: "FL", lat: 25.8197, lng: -80.3556 },
  { id: 118, city: "Fort Lauderdale",          state: "FL", lat: 26.1224, lng: -80.1373 },
  { id: 119, city: "Fort Myers",               state: "FL", lat: 26.5517, lng: -81.8723 },
  { id: 120, city: "Hialeah",                  state: "FL", lat: 25.8576, lng: -80.2781 },
  { id: 121, city: "Homestead",                state: "FL", lat: 25.4759, lng: -80.4773 },
  { id: 122, city: "Jacksonville",             state: "FL", lat: 30.3322, lng: -81.6557 },
  { id: 123, city: "Jupiter",                  state: "FL", lat: 26.9342, lng: -80.0942 },
  { id: 124, city: "Kissimmee",                state: "FL", lat: 28.2919, lng: -81.4076 },
  { id: 125, city: "Lakeland",                 state: "FL", lat: 28.0395, lng: -81.9498 },
  { id: 126, city: "Margate",                  state: "FL", lat: 26.2468, lng: -80.2064 },
  { id: 127, city: "Melbourne",                state: "FL", lat: 28.0836, lng: -80.6081 },
  { id: 128, city: "Naples",                   state: "FL", lat: 26.1420, lng: -81.7948 },
  { id: 129, city: "North Palm Beach",         state: "FL", lat: 26.8185, lng: -80.0642 },
  { id: 130, city: "Orlando",                  state: "FL", lat: 28.5383, lng: -81.3792 },
  { id: 131, city: "Palm Beach Gardens",       state: "FL", lat: 26.8338, lng: -80.1209 },
  { id: 132, city: "Pembroke Pines",           state: "FL", lat: 26.0070, lng: -80.3097 },
  { id: 133, city: "Port Saint Lucie",         state: "FL", lat: 27.2730, lng: -80.3997 },
  { id: 134, city: "Sarasota",                 state: "FL", lat: 27.3364, lng: -82.5307 },
  { id: 135, city: "St. Petersburg",           state: "FL", lat: 27.7676, lng: -82.6403 },
  { id: 136, city: "Tallahassee",              state: "FL", lat: 30.4383, lng: -84.2807 },
  { id: 137, city: "Tampa",                    state: "FL", lat: 27.9506, lng: -82.4572 },
  { id: 138, city: "Wesley Chapel",            state: "FL", lat: 28.2442, lng: -82.3576 },
  // Georgia
  { id: 139, city: "Acworth",                  state: "GA", lat: 34.0660, lng: -84.6780 },
  { id: 140, city: "Augusta",                  state: "GA", lat: 33.4735, lng: -82.0105 },
  { id: 141, city: "Buford",                   state: "GA", lat: 34.1243, lng: -84.0000 },
  { id: 142, city: "Columbus",                 state: "GA", lat: 32.4610, lng: -84.9877 },
  { id: 143, city: "Cumming",                  state: "GA", lat: 34.2073, lng: -84.1400 },
  { id: 144, city: "Duluth",                   state: "GA", lat: 34.0012, lng: -84.1446 },
  { id: 145, city: "Kennesaw",                 state: "GA", lat: 34.0234, lng: -84.6155 },
  { id: 146, city: "Marietta",                 state: "GA", lat: 33.9526, lng: -84.5499 },
  { id: 147, city: "Morrow",                   state: "GA", lat: 33.5829, lng: -84.3394 },
  { id: 148, city: "Savannah",                 state: "GA", lat: 32.0809, lng: -81.0912 },
  // Hawaii
  { id: 149, city: "Honolulu",                 state: "HI", lat: 21.3069, lng: -157.8583 },
  { id: 150, city: "Kahului",                  state: "HI", lat: 20.8893, lng: -156.4729 },
  { id: 151, city: "Kailua-Kona",              state: "HI", lat: 19.6397, lng: -155.9969 },
  { id: 152, city: "Kapolei",                  state: "HI", lat: 21.3340, lng: -158.0681 },
  { id: 153, city: "Lihue",                    state: "HI", lat: 21.9781, lng: -159.3737 },
  // Idaho
  { id: 154, city: "Boise",                    state: "ID", lat: 43.6150, lng: -116.2023 },
  { id: 155, city: "Coeur d'Alene",            state: "ID", lat: 47.6777, lng: -116.7805 },
  { id: 156, city: "Meridian",                 state: "ID", lat: 43.6121, lng: -116.3915 },
  { id: 157, city: "Nampa",                    state: "ID", lat: 43.5407, lng: -116.5635 },
  { id: 158, city: "Twin Falls",               state: "ID", lat: 42.5629, lng: -114.4609 },
  // Illinois
  { id: 159, city: "Aurora",                   state: "IL", lat: 41.7606, lng: -88.3201 },
  { id: 160, city: "Bloomingdale",             state: "IL", lat: 41.9342, lng: -88.0787 },
  { id: 161, city: "Burbank",                  state: "IL", lat: 41.7442, lng: -87.7673 },
  { id: 162, city: "Chicago (Clybourn)",       state: "IL", lat: 41.9198, lng: -87.6560 },
  { id: 163, city: "Glenview",                 state: "IL", lat: 42.0709, lng: -87.8134 },
  { id: 164, city: "Hodgkins",                 state: "IL", lat: 41.7726, lng: -87.8696 },
  { id: 165, city: "Niles",                    state: "IL", lat: 42.0145, lng: -87.8126 },
  { id: 166, city: "Orland Park",              state: "IL", lat: 41.6003, lng: -87.8532 },
  { id: 167, city: "Schaumburg",               state: "IL", lat: 42.0334, lng: -88.0834 },
  { id: 168, city: "Vernon Hills",             state: "IL", lat: 42.2278, lng: -87.9590 },
  { id: 169, city: "Wheeling",                 state: "IL", lat: 42.1392, lng: -87.9209 },
  // Indiana
  { id: 170, city: "Avon",                     state: "IN", lat: 39.7626, lng: -86.4013 },
  { id: 171, city: "Fort Wayne",               state: "IN", lat: 41.0793, lng: -85.1394 },
  { id: 172, city: "Indianapolis",             state: "IN", lat: 39.7684, lng: -86.1581 },
  { id: 173, city: "Merrillville",             state: "IN", lat: 41.4728, lng: -87.3320 },
  { id: 174, city: "Mishawaka",                state: "IN", lat: 41.6614, lng: -86.1586 },
  { id: 175, city: "Noblesville",              state: "IN", lat: 40.0456, lng: -86.0085 },
  // Iowa
  { id: 176, city: "Ankeny",                   state: "IA", lat: 41.7316, lng: -93.6002 },
  { id: 177, city: "Coralville",               state: "IA", lat: 41.6611, lng: -91.5848 },
  // Kansas
  { id: 178, city: "Olathe",                   state: "KS", lat: 38.8814, lng: -94.8191 },
  { id: 179, city: "Overland Park",            state: "KS", lat: 38.9822, lng: -94.6708 },
  // Kentucky
  { id: 180, city: "Lexington",                state: "KY", lat: 38.0406, lng: -84.5037 },
  { id: 181, city: "Louisville",               state: "KY", lat: 38.2527, lng: -85.7585 },
  // Louisiana
  { id: 182, city: "Baton Rouge",              state: "LA", lat: 30.4515, lng: -91.1871 },
  { id: 183, city: "Metairie",                 state: "LA", lat: 29.9994, lng: -90.1794 },
  { id: 184, city: "Shreveport",               state: "LA", lat: 32.5252, lng: -93.7502 },
  // Maine
  { id: 185, city: "South Portland",           state: "ME", lat: 43.6414, lng: -70.2731 },
  // Maryland
  { id: 186, city: "Arundel Mills",            state: "MD", lat: 39.1534, lng: -76.7271 },
  { id: 187, city: "Columbia",                 state: "MD", lat: 39.2037, lng: -76.8610 },
  { id: 188, city: "Frederick",                state: "MD", lat: 39.4143, lng: -77.4105 },
  { id: 189, city: "Gaithersburg",             state: "MD", lat: 39.1434, lng: -77.2014 },
  { id: 190, city: "Glen Burnie",              state: "MD", lat: 39.1651, lng: -76.6274 },
  { id: 191, city: "Lanham",                   state: "MD", lat: 38.9679, lng: -76.8597 },
  { id: 192, city: "Rockville",                state: "MD", lat: 39.0839, lng: -77.1528 },
  { id: 193, city: "Silver Spring",            state: "MD", lat: 38.9907, lng: -77.0261 },
  { id: 194, city: "Wheaton",                  state: "MD", lat: 39.0315, lng: -77.0524 },
  // Massachusetts
  { id: 195, city: "Avon",                     state: "MA", lat: 42.1256, lng: -71.0293 },
  { id: 196, city: "Chicopee",                 state: "MA", lat: 42.1487, lng: -72.6079 },
  { id: 197, city: "Dedham",                   state: "MA", lat: 42.2390, lng: -71.1648 },
  { id: 198, city: "Everett",                  state: "MA", lat: 42.4084, lng: -71.0537 },
  { id: 199, city: "Waltham",                  state: "MA", lat: 42.3765, lng: -71.2356 },
  { id: 200, city: "Westborough",              state: "MA", lat: 42.2701, lng: -71.6198 },
  // Michigan
  { id: 201, city: "Ann Arbor",                state: "MI", lat: 42.2808, lng: -83.7430 },
  { id: 202, city: "Auburn Hills",             state: "MI", lat: 42.6861, lng: -83.2218 },
  { id: 203, city: "Grandville",               state: "MI", lat: 42.9073, lng: -85.7600 },
  { id: 204, city: "Livonia",                  state: "MI", lat: 42.3684, lng: -83.3527 },
  { id: 205, city: "Roseville",                state: "MI", lat: 42.4971, lng: -82.9371 },
  { id: 206, city: "Sterling Heights",         state: "MI", lat: 42.5803, lng: -83.0302 },
  { id: 207, city: "Utica",                    state: "MI", lat: 42.6256, lng: -83.0285 },
  // Minnesota
  { id: 208, city: "Brooklyn Park",            state: "MN", lat: 45.0941, lng: -93.3714 },
  { id: 209, city: "Burnsville",               state: "MN", lat: 44.7677, lng: -93.2777 },
  { id: 210, city: "Eagan",                    state: "MN", lat: 44.8041, lng: -93.1669 },
  { id: 211, city: "Maple Grove",              state: "MN", lat: 45.0725, lng: -93.4557 },
  { id: 212, city: "Rogers",                   state: "MN", lat: 45.1855, lng: -93.5535 },
  { id: 213, city: "St. Paul",                 state: "MN", lat: 44.9537, lng: -93.0900 },
  { id: 214, city: "Woodbury",                 state: "MN", lat: 44.9239, lng: -92.9593 },
  // Missouri
  { id: 215, city: "Brentwood",                state: "MO", lat: 38.6195, lng: -90.3490 },
  { id: 216, city: "Fenton",                   state: "MO", lat: 38.5117, lng: -90.4457 },
  { id: 217, city: "Independence",             state: "MO", lat: 39.0911, lng: -94.4155 },
  { id: 218, city: "Lee's Summit",             state: "MO", lat: 38.9108, lng: -94.3819 },
  // Nebraska
  { id: 219, city: "La Vista",                 state: "NE", lat: 41.1762, lng: -96.0308 },
  { id: 220, city: "Omaha",                    state: "NE", lat: 41.2565, lng: -96.0146 },
  // Nevada
  { id: 221, city: "Henderson",                state: "NV", lat: 36.0395, lng: -115.0280 },
  { id: 222, city: "Las Vegas (Craig)",        state: "NV", lat: 36.2631, lng: -115.2046 },
  { id: 223, city: "Las Vegas (Summerlin)",    state: "NV", lat: 36.1662, lng: -115.3150 },
  { id: 224, city: "Las Vegas (Tropicana)",    state: "NV", lat: 36.1100, lng: -115.2046 },
  { id: 225, city: "North Las Vegas",          state: "NV", lat: 36.2631, lng: -115.1239 },
  { id: 226, city: "Reno",                     state: "NV", lat: 39.5296, lng: -119.8138 },
  { id: 227, city: "Sparks",                   state: "NV", lat: 39.5349, lng: -119.7527 },
  // New Hampshire
  { id: 228, city: "Concord",                  state: "NH", lat: 43.2081, lng: -71.5376 },
  { id: 229, city: "Londonderry",              state: "NH", lat: 42.8651, lng: -71.3742 },
  { id: 230, city: "Nashua",                   state: "NH", lat: 42.7654, lng: -71.4676 },
  // New Jersey
  { id: 231, city: "Brick",                    state: "NJ", lat: 40.0582, lng: -74.1418 },
  { id: 232, city: "Cherry Hill",              state: "NJ", lat: 39.9345, lng: -75.0246 },
  { id: 233, city: "East Hanover",             state: "NJ", lat: 40.8168, lng: -74.3657 },
  { id: 234, city: "Hackensack",               state: "NJ", lat: 40.8859, lng: -74.0435 },
  { id: 235, city: "Hazlet",                   state: "NJ", lat: 40.4176, lng: -74.1718 },
  { id: 236, city: "Linden",                   state: "NJ", lat: 40.6223, lng: -74.2446 },
  { id: 237, city: "Mount Laurel",             state: "NJ", lat: 39.9329, lng: -74.8910 },
  { id: 238, city: "Teterboro",                state: "NJ", lat: 40.8579, lng: -74.0607 },
  { id: 239, city: "Watchung",                 state: "NJ", lat: 40.6423, lng: -74.4469 },
  { id: 240, city: "Wayne",                    state: "NJ", lat: 40.9501, lng: -74.2738 },
  // New Mexico
  { id: 241, city: "Albuquerque",              state: "NM", lat: 35.0844, lng: -106.6504 },
  { id: 242, city: "Rio Rancho",               state: "NM", lat: 35.2528, lng: -106.6630 },
  // New York
  { id: 243, city: "Albany",                   state: "NY", lat: 42.6526, lng: -73.7562 },
  { id: 244, city: "Brooklyn",                 state: "NY", lat: 40.6501, lng: -73.9496 },
  { id: 245, city: "Buffalo",                  state: "NY", lat: 42.8864, lng: -78.8784 },
  { id: 246, city: "East Meadow",              state: "NY", lat: 40.7290, lng: -73.5593 },
  { id: 247, city: "Harlem",                   state: "NY", lat: 40.8116, lng: -73.9465 },
  { id: 248, city: "Rochester",                state: "NY", lat: 43.1566, lng: -77.6088 },
  { id: 249, city: "Staten Island",            state: "NY", lat: 40.5795, lng: -74.1502 },
  { id: 250, city: "Syracuse",                 state: "NY", lat: 43.0481, lng: -76.1474 },
  { id: 251, city: "Westbury",                 state: "NY", lat: 40.7557, lng: -73.5832 },
  { id: 252, city: "Yonkers",                  state: "NY", lat: 40.9312, lng: -73.8988 },
  // North Carolina
  { id: 253, city: "Cary",                     state: "NC", lat: 35.7915, lng: -78.7811 },
  { id: 254, city: "Charlotte (South)",        state: "NC", lat: 35.1401, lng: -80.8957 },
  { id: 255, city: "Charlotte (University)",   state: "NC", lat: 35.3033, lng: -80.7346 },
  { id: 256, city: "Concord",                  state: "NC", lat: 35.4088, lng: -80.5796 },
  { id: 257, city: "Durham",                   state: "NC", lat: 35.9940, lng: -78.8986 },
  { id: 258, city: "Gastonia",                 state: "NC", lat: 35.2621, lng: -81.1873 },
  { id: 259, city: "Greensboro",               state: "NC", lat: 36.0726, lng: -79.7920 },
  { id: 260, city: "Huntersville",             state: "NC", lat: 35.4107, lng: -80.8428 },
  { id: 261, city: "Mooresville",              state: "NC", lat: 35.5849, lng: -80.8098 },
  { id: 262, city: "Raleigh",                  state: "NC", lat: 35.7796, lng: -78.6382 },
  { id: 263, city: "Winston-Salem",            state: "NC", lat: 36.0999, lng: -80.2442 },
  // Ohio
  { id: 264, city: "Cincinnati",               state: "OH", lat: 39.1031, lng: -84.5120 },
  { id: 265, city: "Columbus",                 state: "OH", lat: 39.9612, lng: -82.9988 },
  { id: 266, city: "Dublin",                   state: "OH", lat: 40.1117, lng: -83.1141 },
  { id: 267, city: "Fairborn",                 state: "OH", lat: 39.8287, lng: -84.0191 },
  { id: 268, city: "Kenwood",                  state: "OH", lat: 39.2053, lng: -84.3716 },
  { id: 269, city: "Medina",                   state: "OH", lat: 41.1384, lng: -81.8643 },
  { id: 270, city: "Middleburg Heights",       state: "OH", lat: 41.3678, lng: -81.8124 },
  { id: 271, city: "Reynoldsburg",             state: "OH", lat: 39.9548, lng: -82.8185 },
  { id: 272, city: "Toledo",                   state: "OH", lat: 41.6639, lng: -83.5552 },
  { id: 273, city: "Twinsburg",                state: "OH", lat: 41.3128, lng: -81.4401 },
  // Oklahoma
  { id: 274, city: "Oklahoma City",            state: "OK", lat: 35.4676, lng: -97.5164 },
  { id: 275, city: "Tulsa",                    state: "OK", lat: 36.1540, lng: -95.9928 },
  // Oregon
  { id: 276, city: "Albany",                   state: "OR", lat: 44.6365, lng: -123.1059 },
  { id: 277, city: "Aloha",                    state: "OR", lat: 45.4876, lng: -122.8688 },
  { id: 278, city: "Beaverton",                state: "OR", lat: 45.4871, lng: -122.8037 },
  { id: 279, city: "Bend",                     state: "OR", lat: 44.0582, lng: -121.3153 },
  { id: 280, city: "Clackamas",                state: "OR", lat: 45.4088, lng: -122.5601 },
  { id: 281, city: "Eugene",                   state: "OR", lat: 44.0521, lng: -123.0868 },
  { id: 282, city: "Gresham",                  state: "OR", lat: 45.5001, lng: -122.4302 },
  { id: 283, city: "Hillsboro",                state: "OR", lat: 45.5229, lng: -122.9898 },
  { id: 284, city: "Medford",                  state: "OR", lat: 42.3265, lng: -122.8756 },
  { id: 285, city: "Portland",                 state: "OR", lat: 45.5051, lng: -122.6750 },
  { id: 286, city: "Salem",                    state: "OR", lat: 44.9429, lng: -123.0351 },
  { id: 287, city: "Tigard",                   state: "OR", lat: 45.4237, lng: -122.7712 },
  // Pennsylvania
  { id: 288, city: "Allentown",                state: "PA", lat: 40.6023, lng: -75.4714 },
  { id: 289, city: "Carlisle",                 state: "PA", lat: 40.2012, lng: -77.2002 },
  { id: 290, city: "Horsham",                  state: "PA", lat: 40.1734, lng: -75.1274 },
  { id: 291, city: "Philadelphia (Northeast)", state: "PA", lat: 40.0583, lng: -75.0624 },
  { id: 292, city: "Philadelphia (South)",     state: "PA", lat: 39.9276, lng: -75.1779 },
  { id: 293, city: "Pittsburgh",               state: "PA", lat: 40.4406, lng: -79.9959 },
  { id: 294, city: "Reading",                  state: "PA", lat: 40.3356, lng: -75.9269 },
  { id: 295, city: "Wilkes-Barre",             state: "PA", lat: 41.2459, lng: -75.8813 },
  // Rhode Island
  { id: 296, city: "Coventry",                 state: "RI", lat: 41.6996, lng: -71.5662 },
  // South Carolina
  { id: 297, city: "Charleston",               state: "SC", lat: 32.7765, lng: -79.9311 },
  { id: 298, city: "Columbia",                 state: "SC", lat: 34.0007, lng: -81.0348 },
  { id: 299, city: "Greenville",               state: "SC", lat: 34.8526, lng: -82.3940 },
  { id: 300, city: "Myrtle Beach",             state: "SC", lat: 33.6891, lng: -78.8867 },
  { id: 301, city: "Rock Hill",                state: "SC", lat: 34.9249, lng: -81.0251 },
  // Tennessee
  { id: 302, city: "Brentwood",                state: "TN", lat: 36.0331, lng: -86.7828 },
  { id: 303, city: "Chattanooga",              state: "TN", lat: 35.0456, lng: -85.3097 },
  { id: 304, city: "Franklin",                 state: "TN", lat: 35.9251, lng: -86.8689 },
  { id: 305, city: "Germantown",               state: "TN", lat: 35.0870, lng: -89.8101 },
  { id: 306, city: "Knoxville",                state: "TN", lat: 35.9606, lng: -83.9207 },
  { id: 307, city: "Memphis",                  state: "TN", lat: 35.1495, lng: -90.0490 },
  { id: 308, city: "Murfreesboro",             state: "TN", lat: 35.8456, lng: -86.3903 },
  { id: 309, city: "Nashville (North)",        state: "TN", lat: 36.1748, lng: -86.6831 },
  { id: 310, city: "Nashville (South)",        state: "TN", lat: 36.1627, lng: -86.7816 },
  // Texas
  { id: 311, city: "Allen",                    state: "TX", lat: 33.1032, lng: -96.6706 },
  { id: 312, city: "Amarillo",                 state: "TX", lat: 35.2220, lng: -101.8313 },
  { id: 313, city: "Arlington",                state: "TX", lat: 32.7357, lng: -97.1081 },
  { id: 314, city: "Austin (Domain)",          state: "TX", lat: 30.4015, lng: -97.7553 },
  { id: 315, city: "Austin (Gateway)",         state: "TX", lat: 30.2672, lng: -97.7431 },
  { id: 316, city: "Austin (Southwest)",       state: "TX", lat: 30.2159, lng: -97.8448 },
  { id: 317, city: "Baytown",                  state: "TX", lat: 29.7355, lng: -94.9774 },
  { id: 318, city: "Beaumont",                 state: "TX", lat: 30.0860, lng: -94.1018 },
  { id: 319, city: "Cedar Park",               state: "TX", lat: 30.5552, lng: -97.8203 },
  { id: 320, city: "Corpus Christi",           state: "TX", lat: 27.8006, lng: -97.3964 },
  { id: 321, city: "Dallas (Addison)",         state: "TX", lat: 32.9567, lng: -96.8148 },
  { id: 322, city: "Dallas (LBJ)",             state: "TX", lat: 32.9040, lng: -96.8139 },
  { id: 323, city: "Denton",                   state: "TX", lat: 33.2148, lng: -97.1331 },
  { id: 324, city: "El Paso",                  state: "TX", lat: 31.7619, lng: -106.4850 },
  { id: 325, city: "Fort Worth (North)",       state: "TX", lat: 32.8998, lng: -97.2988 },
  { id: 326, city: "Fort Worth (South)",       state: "TX", lat: 32.7555, lng: -97.3308 },
  { id: 327, city: "Frisco",                   state: "TX", lat: 33.1507, lng: -96.8236 },
  { id: 328, city: "Garland",                  state: "TX", lat: 32.9126, lng: -96.6389 },
  { id: 329, city: "Grand Prairie",            state: "TX", lat: 32.7460, lng: -97.0105 },
  { id: 330, city: "Houston (Bunker Hill)",    state: "TX", lat: 29.7627, lng: -95.5679 },
  { id: 331, city: "Houston (Katy Freeway)",   state: "TX", lat: 29.7858, lng: -95.7366 },
  { id: 332, city: "Houston (Pearland)",       state: "TX", lat: 29.5641, lng: -95.2830 },
  { id: 333, city: "Houston (Richmond Ave)",   state: "TX", lat: 29.5822, lng: -95.5781 },
  { id: 334, city: "Houston (Spring)",         state: "TX", lat: 30.0799, lng: -95.4172 },
  { id: 335, city: "Houston (Webster)",        state: "TX", lat: 29.5375, lng: -95.1188 },
  { id: 336, city: "Hurst",                    state: "TX", lat: 32.8232, lng: -97.1877 },
  { id: 337, city: "Katy",                     state: "TX", lat: 29.7858, lng: -95.8238 },
  { id: 338, city: "Killeen",                  state: "TX", lat: 31.1171, lng: -97.7278 },
  { id: 339, city: "Laredo",                   state: "TX", lat: 27.5306, lng: -99.4803 },
  { id: 340, city: "League City",              state: "TX", lat: 29.5075, lng: -95.0949 },
  { id: 341, city: "Lewisville",               state: "TX", lat: 33.0462, lng: -96.9942 },
  { id: 342, city: "Lubbock",                  state: "TX", lat: 33.5779, lng: -101.8552 },
  { id: 343, city: "McKinney",                 state: "TX", lat: 33.1972, lng: -96.6155 },
  { id: 344, city: "Mesquite",                 state: "TX", lat: 32.7668, lng: -96.5992 },
  { id: 345, city: "Midland",                  state: "TX", lat: 31.9973, lng: -102.0779 },
  { id: 346, city: "Missouri City",            state: "TX", lat: 29.6186, lng: -95.5386 },
  { id: 347, city: "New Braunfels",            state: "TX", lat: 29.7030, lng: -98.1244 },
  { id: 348, city: "Pflugerville",             state: "TX", lat: 30.4394, lng: -97.6200 },
  { id: 349, city: "Plano",                    state: "TX", lat: 33.0198, lng: -96.6989 },
  { id: 350, city: "Richardson",               state: "TX", lat: 32.9483, lng: -96.7299 },
  { id: 351, city: "Round Rock",               state: "TX", lat: 30.5083, lng: -97.6789 },
  { id: 352, city: "San Antonio (NW)",         state: "TX", lat: 29.6911, lng: -98.5806 },
  { id: 353, city: "San Antonio (SE)",         state: "TX", lat: 29.4241, lng: -98.4936 },
  { id: 354, city: "San Antonio (Stone Oak)",  state: "TX", lat: 29.5518, lng: -98.5898 },
  { id: 355, city: "Southlake",                state: "TX", lat: 32.9440, lng: -97.1433 },
  { id: 356, city: "Sugar Land",               state: "TX", lat: 29.6197, lng: -95.6349 },
  { id: 357, city: "The Woodlands",            state: "TX", lat: 30.1658, lng: -95.4613 },
  { id: 358, city: "Tyler",                    state: "TX", lat: 32.3513, lng: -95.3011 },
  { id: 359, city: "Waco",                     state: "TX", lat: 31.5493, lng: -97.1467 },
  // Utah
  { id: 360, city: "Lehi",                     state: "UT", lat: 40.3916, lng: -111.8508 },
  { id: 361, city: "Logan",                    state: "UT", lat: 41.7370, lng: -111.8338 },
  { id: 362, city: "Murray",                   state: "UT", lat: 40.6669, lng: -111.8879 },
  { id: 363, city: "Ogden",                    state: "UT", lat: 41.2230, lng: -111.9738 },
  { id: 364, city: "Orem",                     state: "UT", lat: 40.2969, lng: -111.6946 },
  { id: 365, city: "Salt Lake City",           state: "UT", lat: 40.7608, lng: -111.8910 },
  { id: 366, city: "Sandy",                    state: "UT", lat: 40.5649, lng: -111.8607 },
  { id: 367, city: "St. George",               state: "UT", lat: 37.0965, lng: -113.5684 },
  { id: 368, city: "West Jordan",              state: "UT", lat: 40.6097, lng: -111.9391 },
  // Virginia
  { id: 369, city: "Alexandria",               state: "VA", lat: 38.8048, lng: -77.0469 },
  { id: 370, city: "Charlottesville",          state: "VA", lat: 38.0293, lng: -78.4767 },
  { id: 371, city: "Chantilly",                state: "VA", lat: 38.8951, lng: -77.4322 },
  { id: 372, city: "Chesapeake",               state: "VA", lat: 36.7682, lng: -76.2875 },
  { id: 373, city: "Fredericksburg",           state: "VA", lat: 38.3032, lng: -77.4605 },
  { id: 374, city: "Hampton",                  state: "VA", lat: 37.0299, lng: -76.3452 },
  { id: 375, city: "Harrisonburg",             state: "VA", lat: 38.4496, lng: -78.8689 },
  { id: 376, city: "Manassas",                 state: "VA", lat: 38.7509, lng: -77.4753 },
  { id: 377, city: "Midlothian",               state: "VA", lat: 37.5181, lng: -77.6460 },
  { id: 378, city: "Newport News",             state: "VA", lat: 36.9788, lng: -76.4301 },
  { id: 379, city: "Norfolk",                  state: "VA", lat: 36.8508, lng: -76.2859 },
  { id: 380, city: "Richmond",                 state: "VA", lat: 37.5407, lng: -77.4360 },
  { id: 381, city: "Roanoke",                  state: "VA", lat: 37.2710, lng: -79.9414 },
  { id: 382, city: "Vienna",                   state: "VA", lat: 38.9012, lng: -77.2653 },
  { id: 383, city: "Virginia Beach",           state: "VA", lat: 36.8529, lng: -75.9780 },
  { id: 384, city: "Williamsburg",             state: "VA", lat: 37.2707, lng: -76.7075 },
  { id: 385, city: "Woodbridge",               state: "VA", lat: 38.6582, lng: -77.2494 },
  // Washington
  { id: 386, city: "Auburn",                   state: "WA", lat: 47.3073, lng: -122.2285 },
  { id: 387, city: "Bellingham",               state: "WA", lat: 48.7519, lng: -122.4787 },
  { id: 388, city: "Bothell",                  state: "WA", lat: 47.7601, lng: -122.2054 },
  { id: 389, city: "Burien",                   state: "WA", lat: 47.4704, lng: -122.3468 },
  { id: 390, city: "Covington",                state: "WA", lat: 47.3651, lng: -122.1051 },
  { id: 391, city: "Everett",                  state: "WA", lat: 47.9790, lng: -122.2021 },
  { id: 392, city: "Federal Way",              state: "WA", lat: 47.3223, lng: -122.3126 },
  { id: 393, city: "Gig Harbor",               state: "WA", lat: 47.3323, lng: -122.5794 },
  { id: 394, city: "Issaquah",                 state: "WA", lat: 47.5301, lng: -122.0326 },
  { id: 395, city: "Kennewick",                state: "WA", lat: 46.2112, lng: -119.1372 },
  { id: 396, city: "Kent",                     state: "WA", lat: 47.3809, lng: -122.2348 },
  { id: 397, city: "Kirkland",                 state: "WA", lat: 47.6815, lng: -122.2087 },
  { id: 398, city: "Lacey",                    state: "WA", lat: 47.0381, lng: -122.8234 },
  { id: 399, city: "Lynnwood",                 state: "WA", lat: 47.8268, lng: -122.3071 },
  { id: 400, city: "Monroe",                   state: "WA", lat: 47.8554, lng: -121.9707 },
  { id: 401, city: "Olympia",                  state: "WA", lat: 47.0379, lng: -122.9007 },
  { id: 402, city: "Puyallup",                 state: "WA", lat: 47.1854, lng: -122.2929 },
  { id: 403, city: "Redmond",                  state: "WA", lat: 47.6740, lng: -122.1215 },
  { id: 404, city: "Renton",                   state: "WA", lat: 47.4829, lng: -122.2171 },
  { id: 405, city: "Seattle",                  state: "WA", lat: 47.6062, lng: -122.3321 },
  { id: 406, city: "Shoreline",                state: "WA", lat: 47.7540, lng: -122.3460 },
  { id: 407, city: "Silverdale",               state: "WA", lat: 47.6540, lng: -122.7027 },
  { id: 408, city: "Spokane",                  state: "WA", lat: 47.6588, lng: -117.4260 },
  { id: 409, city: "Spokane Valley",           state: "WA", lat: 47.6726, lng: -117.2394 },
  { id: 410, city: "Tacoma",                   state: "WA", lat: 47.2529, lng: -122.4443 },
  { id: 411, city: "Tukwila",                  state: "WA", lat: 47.4738, lng: -122.2960 },
  { id: 412, city: "Vancouver",                state: "WA", lat: 45.6387, lng: -122.6615 },
  { id: 413, city: "Woodinville",              state: "WA", lat: 47.7543, lng: -122.1498 },
  { id: 414, city: "Yakima",                   state: "WA", lat: 46.6021, lng: -120.5059 },
  // Wisconsin
  { id: 415, city: "Brookfield",               state: "WI", lat: 43.0617, lng: -88.1065 },
  { id: 416, city: "DeForest",                 state: "WI", lat: 43.2464, lng: -89.3398 },
  { id: 417, city: "Green Bay",                state: "WI", lat: 44.5133, lng: -88.0133 },
  { id: 418, city: "Madison",                  state: "WI", lat: 43.0731, lng: -89.4012 },
  { id: 419, city: "Oak Creek",                state: "WI", lat: 42.8856, lng: -87.9001 },
  { id: 420, city: "Pewaukee",                 state: "WI", lat: 43.0806, lng: -88.2537 },
];

// ── State ─────────────────────────────────────────────────────────────────────
let visited = new Set();
const markers = {};

// ── Map ───────────────────────────────────────────────────────────────────────
const map = L.map('map', {
  center: [38.5, -96],
  zoom: 4,
  zoomControl: true,
});

L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
  subdomains: 'abcd',
  maxZoom: 19,
}).addTo(map);

// ── Helpers ───────────────────────────────────────────────────────────────────
function makeIcon(isVisited) {
  return L.divIcon({
    className: '',
    html: `<div class="marker-dot ${isVisited ? 'visited' : 'unvisited'}"></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
    popupAnchor: [0, -10],
  });
}

function makePopupContent(loc) {
  const isV = visited.has(loc.id);
  return `
    <div class="popup-content">
      <div class="popup-city">${loc.city}</div>
      <div class="popup-state">${loc.state}</div>
      <button class="popup-btn ${isV ? 'mark-unvisited' : 'mark-visited'}"
              onclick="toggleVisited(${loc.id})">
        ${isV ? '✓ Mark as Not Visited' : 'Mark as Visited'}
      </button>
    </div>`;
}

function updateProgress() {
  const total = LOCATIONS.length;
  const count = visited.size;
  document.getElementById('visited-count').textContent = count;
  document.getElementById('total-count').textContent = total;
  document.getElementById('progress-fill').style.width = `${(count / total) * 100}%`;
}

// ── Toggle (exposed to popup inline handlers) ─────────────────────────────────
window.toggleVisited = async function (id) {
  const wasVisited = visited.has(id);
  // Optimistic update
  if (wasVisited) {
    visited.delete(id);
  } else {
    visited.add(id);
  }
  updateProgress();

  const loc = LOCATIONS.find(l => l.id === id);
  const marker = markers[id];
  if (marker) {
    marker.setIcon(makeIcon(visited.has(id)));
    if (marker.isPopupOpen()) {
      marker.setPopupContent(makePopupContent(loc));
    }
  }
  updateSidebarItem(id);

  // Persist to API
  const method = wasVisited ? 'DELETE' : 'POST';
  const res = await fetch(`/api/checkins/${id}`, { method });
  if (!res.ok) {
    // Revert on failure
    if (wasVisited) { visited.add(id); } else { visited.delete(id); }
    updateProgress();
    if (marker) {
      marker.setIcon(makeIcon(visited.has(id)));
      if (marker.isPopupOpen()) marker.setPopupContent(makePopupContent(loc));
    }
    updateSidebarItem(id);
  }
};

// ── Build map markers ─────────────────────────────────────────────────────────
LOCATIONS.forEach(loc => {
  const marker = L.marker([loc.lat, loc.lng], {
    icon: makeIcon(visited.has(loc.id)),
  }).addTo(map);

  marker.bindPopup(makePopupContent(loc), { maxWidth: 200 });
  markers[loc.id] = marker;
});

updateProgress();

// ── Sidebar ───────────────────────────────────────────────────────────────────
const sidebar = document.getElementById('sidebar');
const stateGroupsEl = document.getElementById('state-groups');

const byState = {};
LOCATIONS.forEach(loc => {
  if (!byState[loc.state]) byState[loc.state] = [];
  byState[loc.state].push(loc);
});

function buildSidebar() {
  stateGroupsEl.innerHTML = '';
  Object.keys(byState).sort().forEach(state => {
    const locs = byState[state];
    const visitedCount = locs.filter(l => visited.has(l.id)).length;

    const group = document.createElement('div');
    group.className = 'state-group';
    group.dataset.state = state;

    const label = document.createElement('div');
    label.className = 'state-label';
    label.innerHTML = `
      <span>${state}</span>
      <span class="state-progress-text" id="state-prog-${state}">${visitedCount}/${locs.length}</span>`;
    label.addEventListener('click', () => {
      group.querySelector('.state-locations').classList.toggle('open');
    });

    const locList = document.createElement('div');
    locList.className = 'state-locations';

    locs.forEach(loc => {
      const item = document.createElement('div');
      item.className = `location-item ${visited.has(loc.id) ? 'visited' : ''}`;
      item.id = `sidebar-item-${loc.id}`;
      item.innerHTML = `
        <div class="location-check">${visited.has(loc.id) ? '✓' : ''}</div>
        <span>${loc.city}</span>`;
      item.addEventListener('click', () => {
        window.toggleVisited(loc.id);
        map.setView([loc.lat, loc.lng], Math.max(map.getZoom(), 10));
        markers[loc.id]?.openPopup();
      });
      locList.appendChild(item);
    });

    group.appendChild(label);
    group.appendChild(locList);
    stateGroupsEl.appendChild(group);
  });
}

function refreshMarkers() {
  LOCATIONS.forEach(loc => {
    markers[loc.id]?.setIcon(makeIcon(visited.has(loc.id)));
  });
}

function updateSidebarItem(id) {
  const loc = LOCATIONS.find(l => l.id === id);
  if (!loc) return;
  const isV = visited.has(id);

  const item = document.getElementById(`sidebar-item-${id}`);
  if (item) {
    item.className = `location-item ${isV ? 'visited' : ''}`;
    item.querySelector('.location-check').textContent = isV ? '✓' : '';
  }

  const locs = byState[loc.state];
  const visitedCount = locs.filter(l => visited.has(l.id)).length;
  const progEl = document.getElementById(`state-prog-${loc.state}`);
  if (progEl) progEl.textContent = `${visitedCount}/${locs.length}`;
}

// ── Sidebar toggle ────────────────────────────────────────────────────────────
document.getElementById('list-toggle').addEventListener('click', () => {
  sidebar.classList.toggle('hidden');
});

document.getElementById('sidebar-close').addEventListener('click', () => {
  sidebar.classList.add('hidden');
});

// ── Bootstrap: check auth then load checkins ──────────────────────────────────
async function init() {
  const meRes = await fetch('/api/me');
  if (!meRes.ok) {
    document.getElementById('login-overlay').classList.remove('hidden');
    return;
  }

  const checkinRes = await fetch('/api/checkins');
  if (checkinRes.ok) {
    const ids = await checkinRes.json();
    visited = new Set(ids);
  }

  updateProgress();
  refreshMarkers();
  buildSidebar();
}

init();
