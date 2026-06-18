"use client";

import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, ZoomControl } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
// import L from 'leaflet';
// import 'leaflet/dist/leaflet.css';
import { Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Fix for Leaflet marker icons with webpack
// const fixLeafletIcons = () => {
//   delete (L.Icon.Default.prototype as any)._getIconUrl;
//   L.Icon.Default.mergeOptions({
//     iconRetinaUrl: '/leaflet/marker-icon-2x.png',
//     iconUrl: '/leaflet/marker-icon.png',
//     shadowUrl: '/leaflet/marker-shadow.png',
//   });
// };

export default function MapPage() {
  // const [searchQuery, setSearchQuery] = useState('');

  // useEffect(() => {
  //   fixLeafletIcons();
  // }, []);

  // const center: LatLngExpression = [39.8283, -98.5795];

  return (
    <div className="p-6 h-[calc(100vh-80px)] bg-[#0A0A0A]">
      {/* Header and Search Section */}
      <h1 className="text-4xl text-white">MAP</h1>
      <p className="text-2xl text-gray-400 py-2">Coming Soon</p>
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-4">
          {/* Filter Dropdown 1 */}
          {/* <Select>
            <SelectTrigger className="w-[180px] bg-[#1A1A1A] border-[#262626] text-white rounded-full">
              <SelectValue placeholder="Filter by: Element" />
            </SelectTrigger>
            <SelectContent className="bg-[#1A1A1A] border-[#262626] text-white">
              <SelectItem value="all">All Elements</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select> */}
          {/* Filter Dropdown 2 */}
          {/* <Select>
            <SelectTrigger className="w-[180px] bg-[#1A1A1A] border-[#262626] text-white rounded-full">
              <SelectValue placeholder="Filter by: Element" />
            </SelectTrigger>
            <SelectContent className="bg-[#1A1A1A] border-[#262626] text-white">
              <SelectItem value="all">All Elements</SelectItem>
              <SelectItem value="residential">Residential</SelectItem>
              <SelectItem value="commercial">Commercial</SelectItem>
              <SelectItem value="industrial">Industrial</SelectItem>
            </SelectContent>
          </Select> */}
        </div>
      </div>

      {/* Map Container */}
      {/* <div className="relative w-full h-[calc(100vh-180px)] rounded-xl overflow-hidden bg-[#1A1A1A]">
        <div className="absolute top-6 left-6 z-[1000] w-[300px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search property address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#1A1A1A] rounded-full pl-10 pr-4 py-2 text-sm text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#E3FF00] border-none"
            />
          </div>
        </div>

        <div className="w-full h-full">
          <MapContainer
            center={center}
            zoom={4}
            zoomControl={false}
            style={{ width: '100%', height: '100%', background: '#242424' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <ZoomControl position="bottomright" />
          </MapContainer>
        </div>

       
      </div> */}
    </div>
  );
}
