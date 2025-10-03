var fs = require("fs");
const path = require("path");
/**
 * Creates a string version of our object from the file we passed in.
 * @param {string} fileName The file we are reading from.
 * @returns {string} The file as a string.
 */
function readData(fileName) {
  if (typeof fileName !== "string" || fileName.trim() === "") {
    throw new Error("Invalid filename: must be a non-empty string");
  }
  const filePath = path.join(__dirname, fileName);
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found at path: ${filePath}`);
  }
  console.log("Reading file from:", filePath);

  try {
    let file = fs.readFileSync(filePath, "utf-8");
    let railway = JSON.parse(file);
    return railway;
  } catch (error) {
    throw new Error(`Error reading or parsing file: ${error.message}`);
  }
}

/**
 * Returns the networkName as a string
 * @param {Object} data The railway network we are looking through.
 * @returns {string} The networkName as a string.
 */
function getNetworkName(data) {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid input: expected an object");
  }
  return data.networkName;
}

/**
 * Gets the routes from data
 * @param {Object} data The railway network we are looking through.
 * @returns {Object} The routes of the railway.
 */
function getRoutes(data) {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid data: must be an object");
  }
  return data.routes;
}

/**
 * Gets the Route names from data
 * @param {Object} data The railway network we are looking through.
 * @returns {string[]} An array containing the route names.
 */
function getRouteNames(data) {
  let nameArray = new Array();
  for (let route of getRoutes(data)) {
    nameArray.push(route.name);
  }
  return nameArray;
}

/**
 * Gets the route names from data and returns them as strings
 * @param {Object} data The railway network we are looking through.
 * @returns {string} The route names as strings
 */
function routeNamesToString(data) {
  return "\t" + getRouteNames(data).join(", \n\t");
}

/**
 * Gets the spesified route based on the routeName from data.
 * @param {Object} data The railway network we are looking through.
 * @param {string} routeName The route we are looking for.
 * @returns {Object | null} If found returns the spesified route otherwise returns null.
 */
function getRoute(data, routeName) {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid data: must be an object");
  }
  if (typeof routeName !== "string") {
    throw new Error("Route name must be a string");
  }

  for (let route of getRoutes(data)) {
    if (route.name === routeName) {
      return route;
    }
  }
  return null;
}

/**
 * Gets the stops from the route given.
 * @param {Object} route The current route we are looking at.
 * @returns {Object[]} The stops from the current route.
 * @private
 */
function getStops(route) {
  if (!route || typeof route !== "object") {
    throw new Error("Invalid route: must be an object");
  }
  return route.stops;
}

/**
 * Converts all the routes into strings.
 * @param {Object} route The route we are looking at.
 * @returns {string} The routes as strings.
 */
function routeToString(route) {
  let output = "";
  if (route == null) {
    return output;
  } else {
    let distanceFromStart = 0;
    const minPad = 8;
    const maxPad = 18;
    output = `ROUTE: ${route.name}`;
    output += `\n\tStop:   ${"Name:".padEnd(maxPad, " ")}Distance From ${
      route.name
    }:`;
    for (let item of getStops(route)) {
      output += `\n\t${("" + item.stop).padEnd(minPad, " ")}`;
      output += `${item.stationName.padEnd(maxPad, " ")}`;
      output += `${distanceFromStart} miles`;

      distanceFromStart += item.distanceToNext;
    }
    output += `\n\tTotal distance: ${routeDistance(route)}`;
    return output;
  }
}

/**
 * Gives a summary of all the routes in data.
 * @param {Object} data The railway network we are looking through.
 * @returns {String} A summary of the routes as strings.
 */
function routeSummary(data) {
  const maxPad = 27;
  const minPad = 17;
  const dashRepeat = `  ${"-".repeat(78)}\n`;
  addDistances(data);
  let output = `Route Summary: \n`;
  output += `${dashRepeat}`;
  output += `  ${"Route:".padEnd(maxPad, " ")}${"Start:".padEnd(
    minPad,
    " "
  )}${"End:".padEnd(minPad, " ")}Length of route:\n`;
  output += `${dashRepeat}`;
  for (let routes of getRoutes(data)) {
    output += `  ${routes.name.padEnd(maxPad, " ")}`;
    output += `${routes.stops[0].stationName.padEnd(minPad, " ")}`;
    output += `${routes.stops[routes.stops.length - 1].stationName.padEnd(
      minPad,
      " "
    )}`;
    output += `${routes.distance}\n`;
  }
  output += `${dashRepeat}`;
  return output;
}

/**
 * Gets the number of stations in data with no repeats.
 * @param {Object} data The railway network we are looking through.
 * @returns {number} The number of stations in the railway network.
 */
function totalStations(data) {
  let passed = new Array();
  let stationNum = 0;

  for (let cur of getRoutes(data)) {
    for (let stop of getStops(cur)) {
      let station = stop.stationName;
      if (passed.indexOf(station) === -1) {
        stationNum++;
        passed.push(station);
      }
    }
  }
  return stationNum;
}

/**
 * Gets the distance of the route.
 * @param {Object} route The route we are looking in.
 * @returns {number|null} the distance of the route if the route exists or null if it doesn't.
 */
function routeDistance(route) {
  if (!route || !route.stops) {
    return null;
  }

  let total = 0;
  const stops = route.stops;

  for (let i = 0; i < route.stops.length - 1; i++) {
    total += stops[i].distanceToNext || 0;
  }
  return total;
}

/**
 * Finds the longest route in the railway network.
 * @param {Object} data The railway network we are looking through.
 * @returns {Object} The longest route in data.
 */
function findLongestRoute(data) {
  sortRoutesByLength(data);
  return data.routes[0];
}

/**
 * Adds a paramter to the route with the distanace of that route
 * @param {Object} data The railway network we are looking through.
 */
function addDistances(data) {
  for (let route of getRoutes(data)) {
    route["distance"] = routeDistance(route);
  }
}

/**
 * Sorts the routes by length
 * @param {Object} data The railway network we are looking through.
 * @param {boolean} asc whether to sort the route lengths by accending(true) or decending(false) order.
 */
function sortRoutesByName(data) {
  let sorted = new Array();
  let sort = getRouteNames(data);
  sort.sort();

  for (let route of sort) {
    sorted.push(getRoute(data, route));
  }

  order(data, sorted, ascend);
}

/**
 * Sorts the routes by length
 * @param {Object} data The railway network we are looking through.
 * @param {boolean} asc whether to sort the route lengths by accending(true) or decending(false) order.
 */
function sortRoutesByLength(data, asc) {
  let sort = getRoutes(data);
  addDistances(data);

  sort.join();

  sort.sort(compareNumbers);

  order(data, sort, asc);
}

/**
 * Compares two numbers for sorting
 * @param {string} a The first number to compare.
 * @param {string} b The second number to compare.
 * @returns {number} The differnece between the numbers.
 * @private
 */
function compareNumbers(a, b) {
  return a.distance - b.distance;
}

/**
 * Helper function for sorting arrays based on boolean values
 * @param {Object} data The railway network we are looking through.
 * @param {Object[]} array The array we're sorting
 * @param {boolean} acend If (true) then sort largest to smallest. If (false) the sort smallest to largest
 */
function order(data, array, acend) {
  if (acend === true) {
    data.routes = array;
  } else {
    data.routes = array.reverse();
  }
}

/**
 * Conduct a range of tests on the functions developed
 * @param {string} filename - Name of the .json file with data to parse.
 */
// function main(fileName, routeName = "Short Line") {
//   const LINESIZE = 80;

//   // Load the railway data structure from rom file.
//   let data = readData(fileName);

//   // Test route name
//   console.log(
//     "=".repeat(LINESIZE) + "\nTest 1: getNetworkName()\n" + "=".repeat(LINESIZE)
//   );
//   console.log("\t" + getNetworkName(data));

//   // Test getting routes
//   console.log(
//     "=".repeat(LINESIZE) + "\nTest 2: getRoutes()\n" + "=".repeat(LINESIZE)
//   );
//   console.log(
//     "\tThere are " + getRoutes(data).length + " routes on this network"
//   );
//   console.log("\tThe typeof the routes is " + typeof getRoutes(data));

//   // Test getting route names
//   console.log(
//     "=".repeat(LINESIZE) + "\nTest 3: getRouteName()\n" + "=".repeat(LINESIZE)
//   );
//   console.log(JSON.stringify(getRouteNames(data), null, "\t"));

//   // Test getting route names formated as a String
//   console.log(
//     "=".repeat(LINESIZE) +
//       "\nTest 4: routeNamesToString()\n" +
//       "=".repeat(LINESIZE)
//   );
//   console.log(routeNamesToString(data));

//   // Test getting data for one route
//   console.log(
//     "=".repeat(LINESIZE) +
//       "\nTest 5: getRoute() for " +
//       routeName +
//       "\n" +
//       "=".repeat(LINESIZE)
//   );
//   let route = getRoute(data, routeName);

//   if (route != null) console.log("\tFound: " + route.name);
//   else console.log("\tRoute not found");

//   // Test route toString
//   console.log(
//     "=".repeat(LINESIZE) + "\nTest 6: routeToString()\n" + "=".repeat(LINESIZE)
//   );
//   console.log(routeToString(route));

//   // Test route distance calculation
//   console.log(
//     "=".repeat(LINESIZE) + "\nTest 7: routeDistance()\n" + "=".repeat(LINESIZE)
//   );
//   var dist = routeDistance(route);
//   console.log("\tDistance of Line as calculated: " + dist);

//   // Test the routeSummay function
//   console.log(
//     "=".repeat(LINESIZE) + "\nTest 8: routeSummary()\n" + "=".repeat(LINESIZE)
//   );
//   console.log(routeSummary(data));

//   // Test sorting routes by name in ascending order
//   console.log(
//     "=".repeat(LINESIZE) +
//       "\nTest 9: sortRoutesByName()\n" +
//       "=".repeat(LINESIZE)
//   );
//   sortRoutesByName(data, true);
//   console.log(routeSummary(data));

//   // Test sorting routes by name in descending order
//   console.log(
//     "=".repeat(LINESIZE) +
//       "\nTest 10: sortRoutesByName() " +
//       "[DESC]\n" +
//       "=".repeat(LINESIZE)
//   );
//   sortRoutesByName(data);
//   console.log(routeSummary(data));

//   // Test sorting in assending order
//   console.log(
//     "=".repeat(LINESIZE) +
//       "\nTest 11: sortRoutesByLength()\n" +
//       "=".repeat(LINESIZE)
//   );
//   sortRoutesByLength(data, true);
//   console.log(routeSummary(data));

//   // Test sorting in descending order
//   console.log(
//     "=".repeat(LINESIZE) +
//       "\nTest 12: sortRoutesByLength() " +
//       "[DESC]\n" +
//       "=".repeat(LINESIZE)
//   );
//   sortRoutesByLength(data, false);
//   console.log(routeSummary(data));

//   // Test finding the longest route
//   console.log(
//     "=".repeat(LINESIZE) +
//       "\nTest 13: findLongestRoute()\n" +
//       "=".repeat(LINESIZE)
//   );
//   route = findLongestRoute(data);
//   console.log("\tLongest route is: " + routeToString(route) + "\n");

//   // Test routeDistance
//   console.log(
//     "=".repeat(LINESIZE) + "\nTest 14: totalStations()\n" + "=".repeat(LINESIZE)
//   );
//   let n = totalStations(data);
//   console.log("\tThere are " + n + " stations in this network.");

//   // Test finding route from to.
//   // console.log("=".repeat(LINESIZE) +
//   //             "\nOPTIONAL Test :findRoute(start, stop)\n" +
//   //             "=".repeat(LINESIZE));
//   // let str = findRoute(data, "Tortilla Flats","Two Eggs");
//   // console.log(str);
// }

// // Call the main function
// if (require.main === module) {
//   console.log("Command-line arguments:", process.argv); // Debugging line
//   if (process.argv.length < 3) {
//     console.error("Usage: node railway.js <fileName> [routeName]");
//     console.error('Example: node railway.js data.json "Short Line"');
//     process.exit(1);
//   }
//   const fileName = process.argv[2];
//   const routeName = process.argv[3] || "Short Line"; // Default route name
//   main(fileName, routeName);
// }

module.exports = {
  readData,
  getStops,
  getNetworkName,
  getRoutes,
  getRouteNames,
  routeNamesToString,
  getRoute,
  routeToString,
  routeSummary,
  totalStations,
  routeDistance,
  findLongestRoute,
  addDistances,
  sortRoutesByName,
  sortRoutesByLength,
  compareNumbers,
  order,
};
