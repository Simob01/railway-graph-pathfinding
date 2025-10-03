/**
 * @fileoverview
 * Jest unit tests for graph.js using ukRail.json dataset
 * @author
 * Mohammed Mazroui & Marissa Boggs
 * @version April 2025
 */

const path = require("path");
const {
  Graph,
  Node,
  Edge,
  Trip,
  getBestTrips,
  getTrips,
  displayTrips,
} = require("../graph");

const graph = Graph("ukRail.json");

describe("Node class", () => {
  test("creates node and adds edges", () => {
    const nodeA = new Node(1, "London");
    const nodeB = new Node(2, "Cambridge");
    const edge = new Edge("Test Line", nodeB, 50);
    nodeA.addEdge(edge);
    expect(nodeA.name).toBe("London");
    expect(nodeA.edges.length).toBe(1);
    expect(nodeA.edges[0].station.name).toBe("Cambridge");
  });

  test("getEdge returns undefined when not implemented correctly", () => {
    const node = new Node(3, "Test");
    expect(node.getEdge(0)).toBe(undefined);
  });
});

describe("Edge class", () => {
  test("initializes correctly", () => {
    const toNode = new Node(2, "Cambridge");
    const edge = new Edge("East Line", toNode, 60);
    expect(edge.routeName).toBe("East Line");
    expect(edge.station).toBe(toNode);
    expect(edge.distance).toBe(60);
  });
});

describe("Trip class", () => {
  test("copies trip correctly", () => {
    const trip = new Trip();
    trip.stations = ["London", "Cambridge"];
    trip.routes = ["East Line"];
    trip.distance = 75;
    trip.success = true;
    trip.changes = 0;
    trip.text = "Test Trip";
    const copied = trip.copy();
    expect(copied).not.toBe(trip);
    expect(copied.stations).toEqual(trip.stations);
    expect(copied.routes).toEqual(trip.routes);
    expect(copied.distance).toBe(trip.distance);
    expect(copied.success).toBe(trip.success);
    expect(copied.changes).toBe(trip.changes);
    expect(copied.text).toBe(trip.text);
  });

  test("increments distance properly", () => {
    const trip = new Trip();
    trip.increment(25);
    trip.increment(-10);
    expect(trip.distance).toBe(25);
  });

  test("returns correct string from toString", () => {
    const trip = new Trip();
    trip.stations = ["London", "Cambridge", "York"];
    trip.routes = ["East Line", "North Line"];
    trip.distance = 200;
    trip.changes = 1;
    const output = trip.toString();
    expect(output).toMatch("Depart from London");
    expect(output).toMatch("Arrive at York");
    expect(output).toMatch("Total distance: 200 miles");
  });
  test("invalid trip station", () => {
    const tripOne = new Trip();
    tripOne.stations = [];
    const result = tripOne.toString();
    expect(result).toMatch("Invalid trip");
  });
  test("if routes are empty return new line", () => {
    const tripTwo = new Trip();
    tripTwo.stations = ["London"];
    tripTwo.routes = [];
    const resultTwo = tripTwo.toString();
    expect(resultTwo).toBe(
      "Depart from London\n" +
        "Arrive at London\n\n" +
        "Total distance: 0 miles\n\n" +
        "Changes: 0\n\n" +
        "Passing through: London"
    );
  });
});

describe("Graph creation", () => {
  test("creates graph from ukRail.json with expected stations", () => {
    const stationNames = graph.map((node) => node.name);
    expect(graph.length).toBeGreaterThan(0);
    expect(stationNames).toContain("London");
    expect(stationNames).toContain("Cambridge");
    expect(stationNames).toContain("Edinburgh");
  });
  //   test("should return [] for invalid file", () => {
  //     const result = Graph("nonexistent.json");
  //     expect(result).toEqual([]);
  //   });
});
describe("getBestTrips()", () => {
  let graph;

  beforeAll(() => {
    graph = Graph("ukRail.json");
  });

  test("returns valid trip from London to Edinburgh", () => {
    const trips = getBestTrips(graph, "London", "Edinburgh", 2);
    expect(trips.length).toBeGreaterThan(0);
    expect(trips[0].stations[0]).toBe("London");
    expect(trips[0].stations).toContain("Edinburgh");
  });

  test("returns empty array for invalid station names", () => {
    const trips = getBestTrips(graph, "Atlantis", "El Dorado", 1);
    expect(trips).toEqual([]);
  });
});

describe("getTrips()", () => {
  test("finds paths between valid nodes", () => {
    const graph = Graph("ukRail.json");
    const origin = graph.find((n) => n.name === "London");
    const destination = graph.find((n) => n.name === "York");
    const tripsFound = [];
    const initialTrip = new Trip();

    getTrips(graph, origin, destination, initialTrip, tripsFound, null);

    expect(tripsFound.length).toBeGreaterThan(0);
    expect(tripsFound.some((t) => t.success)).toBe(true);
    expect(tripsFound[0].stations[0]).toBe("London");
  });

  describe("displayTrips()", () => {
    beforeEach(() => {
      jest.spyOn(console, "log").mockImplementation(() => {});
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });
    test("should print 'No routes found' if trips array is empty", () => {
      displayTrips([]);
      expect(console.log).toHaveBeenCalledWith(
        "No routes found between these stations."
      );
    });
    test("should print trip summary for non-empty trips", () => {
      const mockTrip = {
        toString: jest.fn(() => "Mock trip details"),
      };

      displayTrips([mockTrip]);
      expect(console.log).toHaveBeenCalledWith("Trip Summary");
      expect(console.log).toHaveBeenCalledWith("++++++++++++++");
      expect(console.log).toHaveBeenCalledWith("Mock trip details");
      expect(mockTrip.toString).toHaveBeenCalled();
    });
  });
});
