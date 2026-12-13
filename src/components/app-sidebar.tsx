import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useMap } from "./maplibre-adapter";
import type { LatLngExpression } from "./maplibre-adapter";
import { ModeToggle } from "./mode-toggle";
import { Search, X, TramFront, TrafficCone } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardHeader, CardTitle } from "./ui/card";
import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { Input } from "./ui/input";
import { Link, NavLink } from "react-router";
import { useStarredRoutes } from "@/hooks/use-starred-routes";
import { useIsMobile } from "@/hooks/use-mobile";
import RpRadarIcon from "@/assets/RpRadar.png";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "./ui/select";
import RapidPenangRoutes from "@/assets/rp/rp_routes_with_shapes.json";
import RapidKLRoutes from "@/assets/rkl/rkl_routes_with_shapes.json";
import MRTFeederRoutes from "@/assets/mrt/mrt_routes_with_shapes.json";
import MYBasNSARoutes from "@/assets/ns_a/ns_a_routes_with_shapes.json";
import MYBasNSBRoutes from "@/assets/ns_b/ns_b_routes_with_shapes.json";
import MYBasMkRoutes from "@/assets/mk/mk_routes_with_shapes.json";
import MyBasJbRoutes from "@/assets/jb/jb_routes_with_shapes.json";
import MyBasPkRoutes from "@/assets/pk/pk_routes_with_shapes.json";
import MyBasKtnRoutes from "@/assets/ktn/ktn_routes_with_shapes.json";
import MyBasAlrRoutes from "@/assets/alr/alr_routes_with_shapes.json";
import MyBasKgrRoutes from "@/assets/kgr/kgr_routes_with_shapes.json";
import MyBasKtbRoutes from "@/assets/ktb/ktb_routes_with_shapes.json";
import MyBasTrgRoutes from "@/assets/trg/trg_routes_with_shapes.json";
import MyBasSwRoutes from "@/assets/sw/sw_routes_with_shapes.json";

import type { RouteType } from "@/hooks/types";
import { useStopSearch } from "@/hooks/use-stop-search";
import {
  formatDistance,
  useNearbyStops,
  useUserLocation,
} from "@/hooks/use-nearby-stops";

const SNAP_POINTS = [0.26, 0.5, 1];

const combinedSelangorKLRoutes = [...RapidKLRoutes, ...MRTFeederRoutes];
const combinedNSRoutes = [...MYBasNSARoutes, ...MYBasNSBRoutes];

export function AppSidebar({
  setPositions,
  setRailVisible,
  railVisible,
  trafficVisible,
  setTrafficVisible,
}: {
  setPositions: Dispatch<SetStateAction<LatLngExpression[][]>>;
  setRailVisible: Dispatch<SetStateAction<boolean>>;
  railVisible: boolean;
  trafficVisible?: boolean;
  setTrafficVisible?: Dispatch<SetStateAction<boolean>>;
}) {
  const map = useMap();
  const [openSearch, setOpenSearch] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [provider, setProvider] = useState<string>(() => {
    return localStorage.getItem("provider") || "rp";
  });

  const [savedRoutes, setSavedRoutes] = useState<(RouteType | undefined)[]>([]);
  const [routes] = useState<RouteType[]>(() => {
    if (provider === "rkl") {
      return combinedSelangorKLRoutes as unknown as RouteType[];
    } else if (provider === "ns") {
      return combinedNSRoutes.sort((a, b) =>
        a.route_id.localeCompare(b.route_id),
      ) as unknown as RouteType[];
    } else if (provider === "mk") {
      return MYBasMkRoutes.sort((a, b) =>
        a.route_id.localeCompare(b.route_id),
      ) as unknown as RouteType[];
    } else if (provider === "jb") {
      return MyBasJbRoutes.sort((a, b) =>
        a.route_id.localeCompare(b.route_id),
      ) as unknown as RouteType[];
    } else if (provider === "pk") {
      return MyBasPkRoutes as unknown as RouteType[];
    } else if (provider === "ktn") {
      return MyBasKtnRoutes as unknown as RouteType[];
    } else if (provider === "alr") {
      return MyBasAlrRoutes as unknown as RouteType[];
    } else if (provider === "kgr") {
      return MyBasKgrRoutes.sort((a, b) =>
        a.route_code.localeCompare(b.route_code),
      ) as unknown as RouteType[];
    } else if (provider === "ktb") {
      return MyBasKtbRoutes as unknown as RouteType[];
    } else if (provider === "trg") {
      return MyBasTrgRoutes.sort((a, b) =>
        a.route_code.localeCompare(b.route_code),
      ) as unknown as RouteType[];
    } else if (provider === "sw") {
      return MyBasSwRoutes as unknown as RouteType[];
    } else {
      return RapidPenangRoutes as unknown as RouteType[];
    }
  });
  const { starred } = useStarredRoutes();
  const inputRef = useRef<HTMLInputElement>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!routes) {
      setSavedRoutes([]);
      return;
    }

    setSavedRoutes(
      routes.filter((r) => {
        return (
          r.route_id ===
          starred.find((starredName) => starredName === r.route_id)
        );
      }),
    );
  }, [starred, provider, routes]);

  if (isMobile) return <></>;

  return (
    <>
      <Sidebar
        onMouseEnter={() => {
          map.scrollWheelZoom.disable();
          map.dragging.disable();
          map.doubleClickZoom.disable();
        }}
        onMouseLeave={() => {
          map.scrollWheelZoom.enable();
          map.dragging.enable();
          map.doubleClickZoom.enable();
        }}
        className=" overflow-hidden w-52 h-full z-1000 left-0 top-0 transform bottom-4 border border-l-0 border-y-0 border-white dark:border-neutral-500 backdrop-blur-lg bg-white/50 dark:bg-white/10 px-2 py-2 rounded-none shadow-md "
        side="left"
        variant="floating"
        collapsible="icon"
      >
        <div className="w-full flex flex-col flex-between">
          <SidebarHeader className=" flex justify-between flex-row items-center w-full">
            <div
              className={`flex flex-row gap-1 items-center justify-center ${
                collapsed ? "hidden" : "block"
              }`}
            >
              <img
                className={`w-8 h-8 object-cover border border-white dark:border-neutral-500 rounded-lg ${
                  collapsed ? "hidden" : "block"
                }`}
                src={RpRadarIcon}
                alt="logo of RPRadar"
              />

              <h2
                className={`font-bold font-serif text-lg whitespace-nowrap ${
                  collapsed ? "hidden" : "block"
                }`}
              >
                <span className="text-red-600 dark:text-red-500">Rp</span>
                Radar
              </h2>
            </div>

            <SidebarTrigger
              className="hover:cursor-pointer"
              onClick={() => setCollapsed((prev) => !prev)}
            />
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenuItem className="mt-1 pl-2">
              <SidebarMenuButton
                className={`hover:cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-700 `}
                onClick={() => {
                  setOpenSearch((prev) => !prev && true);
                  setTimeout(() => {
                    if (inputRef.current) {
                      inputRef.current.focus(); // 👈 focus input when icon clicked
                    }
                  }, 0);
                }}
                asChild
              >
                <div
                  className={`w-8 h-8 flex items-baseline ${
                    openSearch
                      ? "bg-neutral-50 dark:bg-neutral-700"
                      : "bg-transparent"
                  }`}
                >
                  <Search className={"w-4 h-4 text-black dark:text-white"} />
                  <span className="text-lg">Search</span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>

            {savedRoutes.length > 0 && (
              <SidebarGroup>
                <div
                  className={`mt-4 h-4 w-full text-neutral-500 dark:text-neutral-400 text-nowrap `}
                >
                  <p className={`${collapsed ? "hidden" : "block"}`}>
                    Saved Routes
                  </p>
                </div>
                <div className="pt-2 flex flex-col gap-2">
                  {savedRoutes.map((route) => (
                    <Link
                      key={route?.route_id}
                      className=" flex items-center gap-2"
                      to={`/routes/${encodeURIComponent(
                        route?.route_id ?? "",
                      )}`}
                      preventScrollReset
                    >
                      <Button
                        variant={"ghost"}
                        key={route?.route_id}
                        className={`text-[10px] cursor-pointer flex justify-center items-center font-bold border-[1.7px] w-9 h-5 py-1 px-1  ${
                          provider === "rkl" && route?.route_id.startsWith("3")
                            ? "border-[#28ab78]"
                            : route?.route_id === "B1000"
                            ? "bg-[#115740] border-none"
                            : route?.route_id === "GOKL-01-(GREEN)"
                            ? "border-green-400 dark:border-green-600"
                            : route?.route_id === "GOKL-02-(PURPLE)"
                            ? "border-purple-400 dark:border-purple-600"
                            : route?.route_id === "GOKL-03-(RED)"
                            ? "border-red-400 dark:border-red-600"
                            : route?.route_id === "GOKL-04-(BLUE)"
                            ? "border-blue-400 dark:border-blue-600"
                            : route?.route_id === "GOKL-05-(ORANGE)"
                            ? "border-orange-400 dark:border-orange-600"
                            : route?.route_id === "GOKL-06-(PINK)"
                            ? "border-pink-400 dark:border-pink-600"
                            : route?.route_id === "GOKL-07-(TURQUOISE)"
                            ? "border-teal-400 dark:border-teal-600"
                            : route?.route_id === "GOKL-08-(MAROON)"
                            ? "border-rose-800 dark:border-rose-700"
                            : route?.route_id === "GOKL-09-(CHOCOLATE)"
                            ? "border-amber-700 dark:border-amber-600"
                            : route?.route_id === "GOKL-10-(PARROT-GREEN)"
                            ? "border-lime-400 dark:border-lime-600"
                            : route?.route_id === "GOKL-11-(GREY)"
                            ? "border-gray-400 dark:border-gray-600"
                            : route?.route_id === "GOKL-12-(CREAM)"
                            ? "border-amber-300 dark:border-amber-500"
                            : route?.route_id === "GOKL-13-(MAGENTA)"
                            ? "border-fuchsia-400 dark:border-fuchsia-600"
                            : route?.route_id === "GOKL-14"
                            ? "border-cyan-500 dark:border-cyan-600"
                            : route?.route_id === "GOKL-15"
                            ? "border-indigo-400 dark:border-indigo-600"
                            : provider !== "rkl" && provider !== "rp"
                            ? "border-pink-500"
                            : "border-red-500"
                        }  rounded-xl`}
                      >
                        <p className="text-black dark:text-white truncate">
                          {route?.route_code}
                        </p>
                      </Button>
                      <p className="dark:text-white text-black truncate ">
                        {route?.route_name}
                      </p>
                    </Link>
                  ))}
                </div>
              </SidebarGroup>
            )}
          </SidebarContent>
          <SidebarFooter>
            <div className="flex justify-end">
              <div className="flex gap-2">
                {setTrafficVisible && (
                  <Button
                    onClick={() => {
                      setTrafficVisible((prev) => {
                        const newValue = !prev;
                        localStorage.setItem(
                          "trafficVisible",
                          newValue.toString(),
                        );
                        return newValue;
                      });
                    }}
                    variant="ghost"
                    className="z-1005"
                    size="icon"
                    title={
                      trafficVisible
                        ? "Hide traffic layer"
                        : "Show traffic layer"
                    }
                  >
                    {trafficVisible ? (
                      <TrafficCone />
                    ) : (
                      <span className="relative overflow-hidden">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex bg-white w-0.5 -rotate-45 h-full" />
                        <TrafficCone />
                      </span>
                    )}
                    <span className="sr-only">Toggle Traffic Visibility</span>
                  </Button>
                )}
                {provider === "rkl" && (
                  <Button
                    onClick={() => {
                      setRailVisible((prev) => {
                        const newValue = !prev;
                        localStorage.setItem(
                          "railVisible",
                          newValue.toString(),
                        );
                        return newValue;
                      });
                    }}
                    variant="ghost"
                    className="z-1005"
                    size="icon"
                  >
                    {railVisible ? (
                      <TramFront />
                    ) : (
                      <span className="relative overflow-hidden">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex bg-white w-0.5 -rotate-45 h-full" />
                        <TramFront />
                      </span>
                    )}
                    <span className="sr-only">Toggle Rails Visibility</span>
                  </Button>
                )}
                <ModeToggle />
              </div>
            </div>
            <SidebarMenuButton asChild>
              <Select
                onValueChange={(value) => {
                  setProvider(value);
                  setPositions([]);
                  localStorage.setItem("provider", value);
                  window.history.replaceState({}, "", window.location.pathname);
                  window.location.reload();
                }}
                value={provider}
              >
                <SelectTrigger
                  className={`w-full mb-2 ${collapsed && "hidden"}`}
                >
                  <SelectValue placeholder="Select State" />
                </SelectTrigger>
                <SelectContent className="z-1002 border-0 backdrop-blur-lg bg-white/50 dark:bg-white/10">
                  <SelectItem value="rp">Penang</SelectItem>
                  <SelectItem value="rkl">Selangor/KL</SelectItem>
                  <SelectItem value="ns">Seremban</SelectItem>
                  <SelectItem value="mk">Melaka</SelectItem>
                  <SelectItem value="jb">Johor Bahru</SelectItem>
                  <SelectItem value="pk">Ipoh</SelectItem>
                  {/* <SelectItem value="ktn">Kuantan</SelectItem> */}
                  <SelectItem value="alr">Alor Setar</SelectItem>
                  <SelectItem value="kgr">Kangar</SelectItem>
                  <SelectItem value="ktb">Kota Bharu</SelectItem>
                  <SelectItem value="trg">Kuala Terengganu</SelectItem>
                  <SelectItem value="sw">Kuching</SelectItem>
                  {/* <SelectItem value="ktmb">KTMB</SelectItem> */}
                </SelectContent>
              </Select>
            </SidebarMenuButton>

            <div className="flex justify-center w-full h-4">
              <p
                className={`whitespace-nowrap overflow-hidden text-xs text-neutral-400 ${
                  collapsed ? "hidden " : "block "
                }`}
              >
                Data provided by
                <a
                  className="ml-1 dark:text-neutral-300! text-neutral-500! hover:underline underline-offset-2"
                  target="_blank"
                  href="https://data.gov.my/"
                >
                  data.gov.my
                </a>
              </p>
            </div>
          </SidebarFooter>
        </div>
      </Sidebar>
      <SearchSideBar
        collapsed={collapsed}
        openSearch={openSearch}
        setOpenSearch={setOpenSearch}
        inputRef={inputRef}
      />
    </>
  );
}

function SearchSideBar({
  collapsed,
  openSearch,
  setOpenSearch,
  inputRef,
}: {
  collapsed: boolean;
  openSearch: boolean;
  setOpenSearch: React.Dispatch<React.SetStateAction<boolean>>;
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [provider] = useState<string>(() => {
    return localStorage.getItem("provider") || "rp";
  });

  let routes = null;
  if (provider === "rp") {
    routes = RapidPenangRoutes;
  } else if (provider === "rkl") {
    routes = combinedSelangorKLRoutes;
  } else if (provider === "ns") {
    routes = combinedNSRoutes;
  } else if (provider === "mk") {
    routes = MYBasMkRoutes;
  } else if (provider === "jb") {
    routes = MyBasJbRoutes;
  } else if (provider === "pk") {
    routes = MyBasPkRoutes;
  } else if (provider === "ktn") {
    routes = MyBasKtnRoutes;
  } else if (provider === "alr") {
    routes = MyBasAlrRoutes;
  } else if (provider === "kgr") {
    routes = MyBasKgrRoutes;
  } else if (provider === "ktb") {
    routes = MyBasKtbRoutes;
  } else if (provider === "trg") {
    routes = MyBasTrgRoutes;
  } else if (provider === "sw") {
    routes = MyBasSwRoutes;
  }

  const map = useMap();
  const [search, setSearch] = useState("");
  const [searchMode, setSearchMode] = useState<"routes" | "stops">("routes");

  // ----- Route search -----
  const [filteredRoutes, setFilteredRoutes] = useState(() => {
    if (!routes) return [];
    if (
      Array.isArray((routes as any).features) &&
      (routes as any).features.length
    ) {
      return (routes as any).features.map((f: any) => f.properties);
    }
    if (Array.isArray(routes)) {
      return routes as any;
    }
    return [];
  });

  useEffect(() => {
    const handler = setTimeout(() => {
      const term = search.trim().toLowerCase();
      const list =
        routes &&
        Array.isArray((routes as any).features) &&
        (routes as any).features.length
          ? (routes as any).features.map((f: any) => f.properties)
          : Array.isArray(routes)
          ? (routes as any)
          : [];
      const results = list.filter(
        (bus: any) =>
          bus.route_code.toLowerCase().includes(term) ||
          bus.route_name.toLowerCase().includes(term),
      );
      setFilteredRoutes(results);
    }, 300);
    return () => clearTimeout(handler);
  }, [search, routes]);

  // ----- Stop search -----
  const allStops = useStopSearch(provider);
  const [filteredStops, setFilteredStops] = useState<typeof allStops>([]);
  const [totalStopMatches, setTotalStopMatches] = useState(0);

  // ----- Nearby stops (no search term) -----
  const { coords, status: locationStatus } = useUserLocation(
    searchMode === "stops" && search.trim().length === 0,
  );
  const nearbyStops = useNearbyStops(allStops, coords);

  useEffect(() => {
    const handler = setTimeout(() => {
      const term = search.trim().toLowerCase();
      if (!term) {
        setFilteredStops([]);
        setTotalStopMatches(0);
        return;
      }
      const matches = allStops.filter((s) =>
        s.stop_name.toLowerCase().includes(term),
      );
      setTotalStopMatches(matches.length);
      setFilteredStops(matches.slice(0, 30));
    }, 200);
    return () => clearTimeout(handler);
  }, [search, allStops]);

  // Reset search when switching modes
  const handleModeChange = (mode: "routes" | "stops") => {
    setSearchMode(mode);
    setSearch("");
  };

  return (
    <Card
      hidden={!openSearch}
      onMouseEnter={() => {
        map.scrollWheelZoom.disable();
        map.dragging.disable();
        map.doubleClickZoom.disable();
      }}
      onMouseLeave={() => {
        map.scrollWheelZoom.enable();
        map.dragging.enable();
        map.doubleClickZoom.enable();
      }}
      className={`absolute w-96 h-full z-999 left-52 ${
        collapsed && "left-16"
      } duration-200 ease-linear top-0 transform bottom-4 border border-l-0 border-y-0 border-white dark:border-neutral-500 backdrop-blur-lg bg-white/50 dark:bg-white/10 px-0 py-2 rounded-none shadow-md`}
    >
      <CardHeader className="px-2 flex justify-between items-center w-full">
        <CardTitle className="pl-4 text-2xl font-semibold">Search</CardTitle>
        <Button
          className="rounded-full outline-none hover:bg-neutral-50 dark:hover:bg-neutral-700 cursor-pointer"
          onClick={() => setOpenSearch(false)}
          size={"lg"}
          variant={"ghost"}
        >
          <X />
        </Button>
      </CardHeader>

      {/* Mode toggle */}
      <div className="px-4 mb-3 flex gap-2">
        <Button
          variant={searchMode === "routes" ? "outline" : "ghost"}
          size="sm"
          className="flex-1 gap-1 cursor-pointer"
          onClick={() => handleModeChange("routes")}
        >
          Routes
        </Button>
        <Button
          variant={searchMode === "stops" ? "outline" : "ghost"}
          size="sm"
          className="flex-1 gap-1 cursor-pointer"
          onClick={() => handleModeChange("stops")}
        >
          Stops
        </Button>
      </div>

      <div className="px-4 relative w-full">
        <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
        <Input
          ref={inputRef}
          className="pl-10 pr-2 py-2 h-12 text-lg! bg-neutral-50 dark:bg-neutral-900!"
          placeholder={
            searchMode === "routes" ? "Search Routes" : "Search Stops"
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="px-4 h-screen overflow-x-clip overflow-y-auto mt-3 pb-24">
        {searchMode === "routes" ? (
          filteredRoutes.map(
            (
              line: {
                route_id: any;
                route_code?: string;
                route_name?: string;
                shape_ids?: string[];
              },
              index: number,
            ) => (
              <RouteCard
                key={line.route_id}
                index={index}
                length={filteredRoutes.length}
                line={line}
                setOpenSearch={setOpenSearch}
                provider={provider}
              />
            ),
          )
        ) : search.trim().length === 0 ? (
          coords ? (
            nearbyStops.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  No stops within 1 km
                </p>
                <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
                  Type a stop name to search further away
                </p>
              </div>
            ) : (
              <>
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400 px-1 pb-2">
                  Nearby stops
                </p>
                {nearbyStops.map((stop, index) => (
                  <StopCard
                    key={stop.stop_id}
                    stop={stop}
                    index={index}
                    length={nearbyStops.length}
                    setOpenSearch={setOpenSearch}
                    provider={provider}
                    distance={stop.distance}
                  />
                ))}
              </>
            )
          ) : locationStatus === "error" ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                Location unavailable
              </p>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
                Allow location access, or use the find-my-location button on
                the map
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Finding stops near you…
              </p>
            </div>
          )
        ) : filteredStops.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              No stops found
            </p>
            <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
              Check for typos or try a different stop name
            </p>
          </div>
        ) : (
          <>
            {filteredStops.map((stop, index) => (
              <StopCard
                key={stop.stop_id}
                stop={stop}
                index={index}
                length={filteredStops.length}
                setOpenSearch={setOpenSearch}
                provider={provider}
              />
            ))}
            {totalStopMatches > filteredStops.length && (
              <p className="py-3 text-center text-xs text-neutral-400 dark:text-neutral-500">
                Showing first {filteredStops.length} of {totalStopMatches}{" "}
                stops. Type more to narrow down.
              </p>
            )}
          </>
        )}
      </div>
    </Card>
  );
}

export function StopCard({
  stop,
  index,
  length,
  setSnap,
  setOpenSearch,
  provider,
  distance,
}: {
  stop: import("@/hooks/use-stop-search").StopResult;
  index: number;
  length: number;
  setSnap?: React.Dispatch<React.SetStateAction<number | string | null>>;
  setOpenSearch?: React.Dispatch<React.SetStateAction<boolean>>;
  provider: string;
  distance?: number;
}) {
  return (
    <div
      className={`w-full bg-neutral-50 dark:bg-neutral-900 border-b dark:border-neutral-600 px-4 py-3
        ${index === 0 && "rounded-t-3xl"}
        ${index === length - 1 && "rounded-b-3xl mb-4 border-b-0"}`}
    >
      <div className="flex items-center gap-2 mb-2">
        <p className="text-sm font-medium dark:text-neutral-50 text-neutral-900 leading-tight">
          {stop.stop_name}
        </p>
        {typeof distance === "number" && (
          <span className="ml-auto text-xs shrink-0 text-neutral-500 dark:text-neutral-400">
            {formatDistance(distance)}
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {stop.routes.map((route) => (
          <NavLink
            key={route.route_id}
            to={`/routes/${encodeURIComponent(
              route.route_id,
            )}?stopId=${encodeURIComponent(stop.stop_id)}`}
            onPointerDownCapture={(e) => e.stopPropagation()}
            onClick={() => {
              if (document.activeElement instanceof HTMLElement) {
                document.activeElement.blur();
              }
              if (typeof setSnap === "function") setSnap(SNAP_POINTS[0]);
              if (typeof setOpenSearch === "function")
                setTimeout(() => setOpenSearch(false), 50);
            }}
          >
            <div
              title={route.route_name}
              className={`min-w-10 px-1.5 h-6 font-semibold flex justify-center items-center text-xs border-2
                ${
                  provider === "rkl" && route.route_id.startsWith("3")
                    ? "border-[#28ab78]"
                    : route.route_id === "B1000"
                    ? "bg-[#115740] border-none"
                    : route.route_id === "GOKL-01-(GREEN)"
                    ? "border-green-400 dark:border-green-600"
                    : route.route_id === "GOKL-02-(PURPLE)"
                    ? "border-purple-400 dark:border-purple-600"
                    : route.route_id === "GOKL-03-(RED)"
                    ? "border-red-400 dark:border-red-600"
                    : route.route_id === "GOKL-04-(BLUE)"
                    ? "border-blue-400 dark:border-blue-600"
                    : route.route_id === "GOKL-05-(ORANGE)"
                    ? "border-orange-400 dark:border-orange-600"
                    : route.route_id === "GOKL-06-(PINK)"
                    ? "border-pink-400 dark:border-pink-600"
                    : route.route_id === "GOKL-07-(TURQUOISE)"
                    ? "border-teal-400 dark:border-teal-600"
                    : route.route_id === "GOKL-08-(MAROON)"
                    ? "border-rose-800 dark:border-rose-700"
                    : route.route_id === "GOKL-09-(CHOCOLATE)"
                    ? "border-amber-700 dark:border-amber-600"
                    : route.route_id === "GOKL-10-(PARROT-GREEN)"
                    ? "border-lime-400 dark:border-lime-600"
                    : route.route_id === "GOKL-11-(GREY)"
                    ? "border-gray-400 dark:border-gray-600"
                    : route.route_id === "GOKL-12-(CREAM)"
                    ? "border-amber-300 dark:border-amber-500"
                    : route.route_id === "GOKL-13-(MAGENTA)"
                    ? "border-fuchsia-400 dark:border-fuchsia-600"
                    : route.route_id === "GOKL-14"
                    ? "border-cyan-500 dark:border-cyan-600"
                    : route.route_id === "GOKL-15"
                    ? "border-indigo-400 dark:border-indigo-600"
                    : provider !== "rp" && provider !== "rkl"
                    ? "border-pink-400"
                    : "border-red-500"
                }
                rounded-lg text-black dark:text-white hover:opacity-70 transition-opacity cursor-pointer`}
            >
              {route.route_code}
            </div>
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export function RouteCard({
  line,
  index,
  length,
  setSnap,
  setOpenSearch,
  provider,
}: {
  line: {
    route_id: string;
    route_code?: string;
    route_name?: string;
    shape_ids?: string[];
  };
  index: number;
  length: number;
  setSnap?: React.Dispatch<React.SetStateAction<number | string | null>>;
  setOpenSearch?: React.Dispatch<React.SetStateAction<boolean>>;
  provider: string;
}) {
  return (
    <NavLink
      onClick={() => {
        if (typeof setSnap === "function") {
          setSnap(SNAP_POINTS[0]);
        }
        if (typeof setOpenSearch === "function") {
          setTimeout(() => {
            setOpenSearch(false);
          }, 50);
        }
      }}
      className={"flex justify-center"}
      to={`/routes/${encodeURIComponent(line.route_id)}`}
      onPointerDownCapture={(e) => e.stopPropagation()}
    >
      <Button
        className={`w-full dark:hover:bg-neutral-700 cursor-pointer overflow-hidden border-b dark:border-neutral-600 flex justify-between items-center rounded-none py-10 bg-neutral-50 dark:bg-neutral-900
          ${index === 0 && "rounded-t-3xl"}
         ${index === length - 1 && "rounded-b-3xl mb-4 border-b-0"}`}
        variant={"ghost"}
      >
        <p className="text-sm pr-4 whitespace-normal text-left wrap-break-word dark:text-neutral-50 text-neutral-900">
          {line.route_name ?? ""}
        </p>
        <div
          className={`min-w-12 px-2 h-6 font-semibold flex justify-center items-center text-sm border-2 ${
            provider === "rkl" && line.route_id.startsWith("3")
              ? "border-[#28ab78]"
              : line.route_id === "B1000"
              ? "bg-[#115740] border-none"
              : line.route_id === "GOKL-01-(GREEN)"
              ? "border-green-400 dark:border-green-600"
              : line.route_id === "GOKL-02-(PURPLE)"
              ? "border-purple-400 dark:border-purple-600"
              : line.route_id === "GOKL-03-(RED)"
              ? "border-red-400 dark:border-red-600"
              : line.route_id === "GOKL-04-(BLUE)"
              ? "border-blue-400 dark:border-blue-600"
              : line.route_id === "GOKL-05-(ORANGE)"
              ? "border-orange-400 dark:border-orange-600"
              : line.route_id === "GOKL-06-(PINK)"
              ? "border-pink-400 dark:border-pink-600"
              : line.route_id === "GOKL-07-(TURQUOISE)"
              ? "border-teal-400 dark:border-teal-600"
              : line.route_id === "GOKL-08-(MAROON)"
              ? "border-rose-800 dark:border-rose-700"
              : line.route_id === "GOKL-09-(CHOCOLATE)"
              ? "border-amber-700 dark:border-amber-600"
              : line.route_id === "GOKL-10-(PARROT-GREEN)"
              ? "border-lime-400 dark:border-lime-600"
              : line.route_id === "GOKL-11-(GREY)"
              ? "border-gray-400 dark:border-gray-600"
              : line.route_id === "GOKL-12-(CREAM)"
              ? "border-amber-300 dark:border-amber-500"
              : line.route_id === "GOKL-13-(MAGENTA)"
              ? "border-fuchsia-400 dark:border-fuchsia-600"
              : line.route_id === "GOKL-14"
              ? "border-cyan-500 dark:border-cyan-600"
              : line.route_id === "GOKL-15"
              ? "border-indigo-400 dark:border-indigo-600"
              : provider !== "rp" && provider !== "rkl"
              ? "border-pink-400"
              : "border-red-500"
          } rounded-lg text-black dark:text-white`}
        >
          {line.route_code ?? ""}
        </div>
      </Button>
    </NavLink>
  );
}
