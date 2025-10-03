/**
 * @fileoverview
 *
 * @author Marissa Boggs & Mohammed Mazroui
 * @version 3.6.25
 */
const { readData, getRoutes, getStops } = require("./railway.js");
/**
 * Holds data for a station. On a graph this will represent the nodes of the
 * graph.  Each station hold an array of links to other stations (these
 * represent the edges of a graph).
 * @param id {number} The id number of the node.
 * @param name {string} The name of the node.
 */
function Node(id, name) {
  this.name = name;
  this.id = id;
  this.edges = [];

  this.getEdge = function (index) {
    this.edges[index];
  };

  this.addEdge = function (edge) {
    this.edges.push(edge);
  };
}

function Trip() {
  this.stations = [];
  this.routes = [];
  this.distance = 0;
  this.text = "";
  this.success = false;
  this.changes = 0;

  this.copy = function () {
    const newTrip = new Trip();
    newTrip.stations = [...this.stations];
    newTrip.routes = [...this.routes];
    newTrip.distance = this.distance;
    newTrip.text = this.text;
    newTrip.success = this.success;
    newTrip.changes = this.changes;
    return newTrip;
  };

  this.increment = function (amt) {
    if (typeof amt == "number" && amt > 0) {
      this.distance += amt;
    }
  };

  this.toString = function () {
    if (this.stations.length === 0) return "Invalid trip";

    let output = `Depart from ${this.stations[0]}`;

    if (this.routes.length > 0) {
      output += ` on the ${this.routes[0]}\n`;
    } else {
      output += "\n";
    }

    for (let i = 1; i < this.routes.length; i++) {
      output += ` At ${this.stations[i]}, changes to ${this.routes[i]}\n`;
    }

    output += `Arrive at ${this.stations[this.stations.length - 1]}\n\n`;
    output += `Total distance: ${this.distance} miles\n\n`;
    output += `Changes: ${this.changes}\n\n`;
    output += `Passing through: ${this.stations.join(", ")}`;

    return output;
  };
}

/**
 * Edges in the graph (links between one station and the next.) This object is
 * what allows the stations to become nodes on a graph.
 * @param routeName {string} The name of the currentRoute.
 * @param station {Obect} Node we are connecting to
 * @param distance {number} distance to get to the station
 */
function Edge(routeName, station, distance) {
  this.routeName = routeName;
  this.distance = distance;
  this.station = station;
}

// TODO: The rest of your code goes below here!

/**
 * Creates a graph from railway network data
 * @param {string} fileName The name of the data file
 * @returns {Node[]} An array of nodes representing the graph
 */
function Graph(fileName) {
  try {
    const data = readData(fileName);
    const routes = getRoutes(data);
    if (!routes || !Array.isArray(routes)) {
      console.log(route.name + "is not defined");
      return [];
    }
    const graph = [];
    const stationsMap = new Map();
    for (let route of routes) {
      if (
        !route.stops ||
        !Array.isArray(route.stops) ||
        route.stops.length === 0
      ) {
        console.log("Error: Route " + route.name + " has no valid stops");
      } else {
        for (let i = 0; i < route.stops.length; i++) {
          const currentStop = route.stops[i];
          let currentNode;

          if (stationsMap.has(currentStop.stationName)) {
            currentNode = stationsMap.get(currentStop.stationName);
          } else {
            currentNode = new Node(
              currentStop.stationID,
              currentStop.stationName
            );
            stationsMap.set(currentStop.stationName, currentNode);
            graph.push(currentNode);
          }
          if (
            i < route.stops.length - 1 &&
            currentStop.distanceToNext !== null
          ) {
            const nextStop = route.stops[i + 1];
            let nextNode;

            if (stationsMap.has(nextStop.stationName)) {
              nextNode = stationsMap.get(nextStop.stationName);
            } else {
              nextNode = new Node(nextStop.stationID, nextStop.stationName);
              stationsMap.set(nextStop.stationName, nextNode);
              graph.push(nextNode);
            }

            const edgeToNext = new Edge(
              route.name,
              nextNode,
              currentStop.distanceToNext
            );
            currentNode.addEdge(edgeToNext);
          }
        }
      }
    }

    return graph;
  } catch (error) {
    console.error("Error creating graph: " + error.message);
    return [];
  }
}

/**
 * Finds the best trips between origin and destination
 * @param {Node[]} graph The railway graph
 * @param {string} originName The name of the origin station
 * @param {string} destinationName The name of the destination station
 * @param {number} maxResults Maximum number of trips to return
 * @returns {object} Object containing both fewest changes and shortest distance trips
 */
/**
 * Finds the best trips between origin and destination, sorted by:
 * 1. Fewest changes
 * 2. Shortest distance (if changes are equal)
 */
function getBestTrips(graph, origin, destination, maxResults) {
  const tripsFound = [];
  const originNode = graph.find((node) => node.name === origin);
  const destinationNode = graph.find((node) => node.name === destination);

  if (!originNode || !destinationNode) {
    console.error("Station not found!");
    return [];
  }

  const initialTrip = new Trip();
  getTrips(graph, originNode, destinationNode, initialTrip, tripsFound, null);

  const successfulTrips = tripsFound.filter((trip) => trip.success);
  const sortedTrips = successfulTrips.sort((a, b) => {
    if (a.changes !== b.changes) {
      return a.changes - b.changes;
    }
    return a.distance - b.distance;
  });

  return sortedTrips.slice(0, maxResults);
}

/**
 * Finds trips between origin and destination stations
 * @param {Node[]} graph The railway graph
 * @param {Node} currentNode The current node
 * @param {Node} destination The destination node
 * @param {Trip} trip The current trip
 * @param {Trip[]} tripsFound Array to store found trips
 * @param {string} currentRouteName The name of the current route
 */
function getTrips(graph, origin, destination, trip, tripsFound, routeName) {
  if (!trip.stations.includes(origin.name)) {
    trip.stations.push(origin.name);

    if (
      routeName &&
      (trip.routes.length === 0 ||
        trip.routes[trip.routes.length - 1] !== routeName)
    ) {
      trip.routes.push(routeName);
    }

    if (origin.name === destination.name) {
      trip.success = true;
      tripsFound.push(trip.copy());
      return;
    }

    for (let edge of origin.edges) {
      const nextNode = edge.station;

      if (!trip.stations.includes(nextNode.name)) {
        const newTrip = trip.copy();
        newTrip.increment(edge.distance);
        if (routeName !== null && edge.routeName !== routeName) {
          newTrip.changes++;
        }

        getTrips(
          graph,
          nextNode,
          destination,
          newTrip,
          tripsFound,
          edge.routeName
        );
      }
    }
  }
}

/**
 * Displays trip information
 * @param {object} tripsObject Object containing fewest changes and shortest distance trips
 */
/**
 * Displays the top N trips (already sorted by changes + distance)
 */
function displayTrips(trips) {
  if (trips.length === 0) {
    console.log("No routes found between these stations.");
    return;
  }

  console.log(`Trip Summary`);
  trips.forEach((trip, index) => {
    console.log(`++++++++++++++`);
    console.log(trip.toString());
  });
}

// function main() {
//   try {
//     const args = process.argv.slice(2);
//     if (args.length < 3) {
//       console.log(
//         "Usage: node graph.js <data set> <origin> <destination> [<max results>]"
//       );
//       return;
//     }
//     const dataFile = args[0];
//     const origin = args[1];
//     const destination = args[2];
//     const maxResults = args.length >= 4 ? parseInt(args[3], 10) : 1;

//     if (isNaN(maxResults)) {
//       console.error("Error: <max results> must be a number");
//       console.log(
//         "Usage: node graph.js <data set> <origin> <destination> [<max results>]"
//       );
//       return;
//     }
//     const railwayGraph = Graph(dataFile);

//     if (railwayGraph.length === 0) {
//       console.error("Error: Unable to build graph from the data file");
//       return;
//     }

//     const trips = getBestTrips(railwayGraph, origin, destination, maxResults);
//     displayTrips(trips);
//   } catch (error) {
//     console.error("Error in main: " + error.message);
//     console.log(
//       "Usage: node graph.js <data set> <origin> <destination> [<max results>]"
//     );
//   }
// }

// if (require.main === module) {
//   main();
// }
module.exports = {
  Graph,
  Node,
  Edge,
  Trip,
  getBestTrips,
  getTrips,
  displayTrips,
  getRoutes,
  readData,
};
