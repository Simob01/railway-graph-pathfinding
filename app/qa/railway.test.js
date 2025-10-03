/**
 * @fileoverview
 *
 * @author Marissa Boggs & Mohammed Mazroui
 * @version 13th April 2025
 */

const path = require("path");
const fs = require("fs");
const railway = require("../railway");

describe("Railway Tests", () => {
  let ukRailData;
  const testFile = "ukRail.json";
  const invalidFile = "invalid.json";
  const emptyData = { networkName: "", routes: [] };
  let eastCoastRoute;

  beforeAll(() => {
    ukRailData = railway.readData(testFile);
    eastCoastRoute = railway.getRoute(ukRailData, "East Coast Main Line");
  });

  describe("readData()", () => {
    test("should correctly load UK railway data", () => {
      expect(ukRailData).toBeDefined();
      expect(ukRailData.networkName).toBe("RailTrack2022");
      expect(ukRailData.routes.length).toBeGreaterThan(0);
    });

    test("should throw error for non-existent file", () => {
      expect(() => railway.readData(invalidFile)).toThrow();
    });

    test("should throw error for invalid filename type", () => {
      expect(() => railway.readData(123)).toThrow();
      expect(() => railway.readData(null)).toThrow();
      expect(() => railway.readData("")).toThrow();
    });

    test("should throw error for invalid JSON", () => {
      const corruptFile = "corrupt.json";
      fs.writeFileSync(corruptFile, "not json");
      expect(() => railway.readData(corruptFile)).toThrow();
      fs.unlinkSync(corruptFile);
    });
  });

  describe("getNetworkName()", () => {
    it("should return correct network name", () => {
      expect(railway.getNetworkName(ukRailData)).toBe("RailTrack2022");
    });

    it("should throw error for invalid input", () => {
      expect(() => railway.getNetworkName(null)).toThrow();
      expect(() => railway.getNetworkName(123)).toThrow();
    });
  });

  describe("getRoutes()", () => {
    it("should return all routes", () => {
      const routes = railway.getRoutes(ukRailData);
      expect(routes.length).toBe(14);
      expect(routes[0].name).toBe("East Coast Main Line");
    });

    it("should throw error for invalid input", () => {
      expect(() => railway.getRoutes(null)).toThrow();
      expect(() => railway.getRoutes(123)).toThrow();
    });
  });

  describe("getRouteNames()", () => {
    it("should return all route names", () => {
      const names = railway.getRouteNames(ukRailData);
      expect(names.length).toBe(14);
      expect(names).toContain("East Coast Main Line");
      expect(names).toContain("West Coast Main Line");
    });
  });

  describe("routeNamesToString()", () => {
    it("should format route names correctly", () => {
      const result = railway.routeNamesToString(ukRailData);
      expect(result).toContain("East Coast Main Line");
      expect(result).toContain("West Coast Main Line");
      expect(result.startsWith("\t")).toBe(true);
    });
  });

  describe("getRoute()", () => {
    it("should find existing route", () => {
      const route = railway.getRoute(ukRailData, "East Coast Main Line");
      expect(route).toBeDefined();
      expect(route.name).toBe("East Coast Main Line");
      expect(route.stops.length).toBe(9);
    });

    it("should return null for non-existent route", () => {
      expect(railway.getRoute(ukRailData, "No Such Route")).toBeNull();
    });

    it("should handle route with Welsh station name", () => {
      const route = railway.getRoute(ukRailData, "Wales Main Line");
      const welshStation = route.stops.find((s) =>
        s.stationName.includes("Llanfairpwllgwyngyll")
      );
      expect(welshStation).toBeDefined();
    });
    it("should throw error for invalid inputs", () => {
      expect(() => railway.getRoute(null, "Route")).toThrow();
      expect(() => railway.getRoute(ukRailData, 123)).toThrow();
    });
  });

  describe("getStops()", () => {
    it("should return stops for a route", () => {
      const stops = railway.getStops(eastCoastRoute);
      expect(stops.length).toBe(9);
      expect(stops[0].stationName).toBe("London");
    });

    it("should throw error for null route", () => {
      expect(() => railway.getStops(null)).toThrow();
    });
  });

  describe("routeToString()", () => {
    it("return output when route is null", () => {
      const result = railway.routeToString(null);
      expect(result).toContain("");
    });

    it("should format East Coast Main Line correctly", () => {
      const result = railway.routeToString(eastCoastRoute);
      expect(result).toContain("ROUTE: East Coast Main Line");
      expect(result).toContain(
        "Stop:   Name:             Distance From East Coast Main Line:"
      );
      expect(result).toContain("1       London            0 miles");
      expect(result).toContain("9       Edinburgh         500 miles");
      expect(result).toContain("Total distance: 500");
    });

    it("should handle route with Welsh station name", () => {
      const walesRoute = railway.getRoute(ukRailData, "Wales Main Line");
      const result = railway.routeToString(walesRoute);
      expect(result).toContain("Llanfairpwllgwyngyll");
    });

    it("should return empty string for null route", () => {
      const result = railway.routeToString(null);
      expect(result).toBe("");
    });

    it("should handle route with no stops", () => {
      const emptyRoute = { name: "Empty Route", stops: [] };
      const result = railway.routeToString(emptyRoute);
      expect(result).toContain("ROUTE: Empty Route");
      expect(result).toContain("Total distance: 0");
    });
  });

  describe("routeDistance()", () => {
    it("should return null if route or route.stop doesn't exist", () => {
      expect(railway.routeDistance({})).toBe(null);
    });

    it("should calculate correct distance for East Coast Main Line", () => {
      expect(railway.routeDistance(eastCoastRoute)).toBe(
        75 + 40 + 80 + 50 + 75 + 50 + 30 + 100
      );
    });

    it("should return 0 for route with no distances", () => {
      expect(railway.routeDistance({ stops: [{ distanceToNext: 0 }] })).toBe(0);
    });

    it("should handle route with missing distanceToNext", () => {
      const route = {
        stops: [{ distanceToNext: 10 }, { distanceToNext: 20 }],
      };
      expect(railway.routeDistance(route)).toBe(10);
    });
  });

  describe("routeSummary()", () => {
    it("should generate correct summary", () => {
      const summary = railway.routeSummary(ukRailData);
      expect(summary).toContain("Route Summary");
      expect(summary).toContain("East Coast Main Line");
      expect(summary).toContain("West Coast Main Line");
      expect(summary).toContain("Length of route");
    });
  });

  describe("totalStations()", () => {
    it("should count all unique stations", () => {
      const count = railway.totalStations(ukRailData);
      expect(count).toBeGreaterThan(30);
      expect(count).toBeLessThan(60);
    });

    it("should count stations with special characters", () => {
      expect(railway.totalStations(ukRailData)).toBeGreaterThan(50);
    });

    it("should throw error for invalid input", () => {
      expect(() => railway.totalStations(null)).toThrow();
    });
  });

  describe("findLongestRoute()", () => {
    it("should identify the longest route", () => {
      const longest = railway.findLongestRoute(ukRailData);
      expect(["East Coast Main Line", "West Coast Main Line"]).toContain(
        longest.name
      );
      expect(longest.distance).toBeGreaterThan(400);
    });
  });

  describe("addDistances()", () => {
    it("should add distance property to all routes", () => {
      const testData = JSON.parse(JSON.stringify(ukRailData));
      railway.addDistances(testData);
      testData.routes.forEach((route) => {
        expect(route.distance).toBeDefined();
        expect(route.distance).toBe(railway.routeDistance(route));
      });
    });
  });

  describe("sortRoutesByName()", () => {
    it("should sort routes alphabetically ascending", () => {
      const testData = JSON.parse(JSON.stringify(ukRailData));
      railway.sortRoutesByName(testData, true);
      const names = railway.getRouteNames(testData);
      expect(names[0]).toBe("Central Wales Line");
      expect(names[names.length - 1]).toBe("West Scotland Line");
    });

    it("should sort routes alphabetically descending", () => {
      const testData = JSON.parse(JSON.stringify(ukRailData));
      railway.sortRoutesByName(testData, false);
      const names = railway.getRouteNames(testData);
      expect(names[0]).toBe("West Scotland Line");
      expect(names[names.length - 1]).toBe("Central Wales Line");
    });
  });

  describe("sortRoutesByLength()", () => {
    it("should sort routes by length ascending", () => {
      const testData = JSON.parse(JSON.stringify(ukRailData));
      railway.sortRoutesByLength(testData, true);
      const routes = railway.getRoutes(testData);
      for (let i = 1; i < routes.length; i++) {
        expect(routes[i].distance).toBeGreaterThanOrEqual(
          routes[i - 1].distance
        );
      }
    });

    it("should sort routes by length descending", () => {
      const testData = JSON.parse(JSON.stringify(ukRailData));
      railway.sortRoutesByLength(testData, false);
      const routes = railway.getRoutes(testData);
      for (let i = 1; i < routes.length; i++) {
        expect(routes[i].distance).toBeLessThanOrEqual(routes[i - 1].distance);
      }
    });
  });

  describe("compareNumbers()", () => {
    it("should compare numbers correctly", () => {
      expect(railway.compareNumbers({ distance: 10 }, { distance: 20 })).toBe(
        -10
      );
      expect(railway.compareNumbers({ distance: 30 }, { distance: 10 })).toBe(
        20
      );
      expect(railway.compareNumbers({ distance: 15 }, { distance: 15 })).toBe(
        0
      );
    });
  });

  describe("order()", () => {
    it("should reverse array when ascend is false", () => {
      const data = { routes: [1, 2, 3] };
      railway.order(data, [1, 2, 3], false);
      expect(data.routes).toEqual([3, 2, 1]);
    });

    it("should keep order when ascend is true", () => {
      const data = { routes: [1, 2, 3] };
      railway.order(data, [1, 2, 3], true);
      expect(data.routes).toEqual([1, 2, 3]);
    });
  });
});
