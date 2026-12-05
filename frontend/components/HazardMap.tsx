"use client";

import {
  useEffect,
} from "react";

import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";

import L from "leaflet";

import {
  Detection,
  HazardType,
} from "@/types/detection";


interface HazardMapProps {
  detections: Detection[];
}



/* =========================================================
   HAZARD MARKER COLORS
========================================================= */

const hazardColors: Record<HazardType, string> = {
  "Alligator Cracking": "#EF4444",
  "Bleeding": "#F97316",
  "Block Cracking": "#EAB308",
  "Corrugation and Shoving": "#84CC16",
  "Depression": "#22C55E",
  "Joint Reflection Cracking": "#14B8A6",
  "Longitudinal Cracking": "#06B6D4",
  "Patching": "#3B82F6",
  "Potholes": "#6366F1",
  "Raveling": "#8B5CF6",
  "Rutting": "#A855F7",
  "Slippage Cracking": "#D946EF",
  "Stripping": "#EC4899",
  "Transverse Cracking": "#64748B",
};


/* =========================================================
   CREATE CUSTOM HAZARD MARKER
========================================================= */

const createHazardMarker = (hazardType: HazardType) => {
  const color = hazardColors[hazardType] || "#22D3EE";

  return L.divIcon({
    className: "",

    html: `
      <div
        style="
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: ${color};
          border: 3px solid white;
          box-shadow: 0 0 0 3px ${color}40;
        "
      ></div>
    `,

    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -12],
  });
};


/* =========================================================
   MAP RESIZE FIX
========================================================= */

function MapResizeFix() {

  const map = useMap();


  useEffect(() => {

    const fixSize = () => {

      map.invalidateSize();

    };


    const timer1 =
      window.setTimeout(
        fixSize,
        100
      );

    const timer2 =
      window.setTimeout(
        fixSize,
        500
      );


    window.addEventListener(
      "resize",
      fixSize
    );


    const container =
      map.getContainer();


    const resizeObserver =
      new ResizeObserver(
        () => {

          map.invalidateSize();

        }
      );


    resizeObserver.observe(
      container
    );


    return () => {

      window.clearTimeout(
        timer1
      );

      window.clearTimeout(
        timer2
      );


      window.removeEventListener(
        "resize",
        fixSize
      );


      resizeObserver.disconnect();

    };

  }, [
    map,
  ]);


  return null;
}


/* =========================================================
   FIT DETECTION BOUNDS
========================================================= */

function FitDetectionBounds({
  detections,
}: {
  detections: Detection[];
}) {

  const map = useMap();


  useEffect(() => {

    const located =
      detections.filter(
        (detection) =>
          detection.latitude != null
          &&
          detection.longitude != null
      );


    if (
      located.length === 0
    ) {

      return;

    }


    const points =
      located.map(
        (detection) =>
          [
            Number(
              detection.latitude
            ),

            Number(
              detection.longitude
            ),
          ] as [
            number,
            number,
          ]
      );


    if (
      points.length === 1
    ) {

      map.setView(
        points[0],
        17
      );

      return;

    }


    const bounds =
      L.latLngBounds(
        points
      );


    map.fitBounds(
      bounds,
      {
        padding: [
          40,
          40,
        ],

        maxZoom: 17,
      }
    );

  }, [
    detections,
    map,
  ]);


  return null;
}


/* =========================================================
   MAIN MAP
========================================================= */

export default function HazardMap({
  detections,
}: HazardMapProps) {

  const locatedDetections =
    detections.filter(
      (detection) =>
        detection.latitude != null
        &&
        detection.longitude != null
    );


  const center:
    [number, number] =

    locatedDetections.length > 0

      ? [
          Number(
            locatedDetections[
              0
            ].latitude
          ),

          Number(
            locatedDetections[
              0
            ].longitude
          ),
        ]

      : [
          14.5995,
          120.9842,
        ];


  return (

    <div
      className="
        relative
        w-full
        h-full
      "
      style={{
        minHeight:
          "400px",
      }}
    >

      <MapContainer
        center={
          center
        }
        zoom={
          locatedDetections.length
            > 0
            ? 16
            : 12
        }
        scrollWheelZoom={
          true
        }
        className="
          absolute
          inset-0
        "
        style={{
          width:
            "100%",

          height:
            "100%",

          minHeight:
            "400px",
        }}
      >

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />


        <MapResizeFix />


        <FitDetectionBounds
          detections={
            locatedDetections
          }
        />


        {locatedDetections.map(
          (detection) => (

            <Marker
              key={
                detection.id
              }
              position={[
                Number(
                  detection.latitude
                ),

                Number(
                  detection.longitude
                ),
              ]}
              icon={
                createHazardMarker(detection.hazard_type)
              }
            >

              <Popup
                maxWidth={
                  320
                }
              >

                <div
                  style={{
                    width:
                      "250px",
                  }}
                >

                  {/* ==============================
                      DETECTION IMAGE
                  =============================== */}

                  {detection.image_url && (

                    <a
                      href={
                        detection.image_url
                      }
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display:
                          "block",

                        marginBottom:
                          "10px",
                      }}
                    >

                      <img
                        src={
                          detection.image_url
                        }
                        alt={
                          detection.hazard_type
                        }
                        style={{
                          display:
                            "block",

                          width:
                            "100%",

                          height:
                            "140px",

                          objectFit:
                            "cover",

                          borderRadius:
                            "6px",
                        }}
                      />

                    </a>

                  )}


                  <strong
                    style={{
                      fontSize:
                        "14px",
                    }}
                  >
                    {
                      detection.hazard_type
                    }
                  </strong>


                  <div
                    style={{
                      marginTop:
                        "6px",

                      fontSize:
                        "12px",

                      lineHeight:
                        "1.6",
                    }}
                  >

                    {detection.test_sessions && (

                      <>

                        Trial:{" "}

                        <strong>

                          {
                            detection
                              .test_sessions
                              .trial_number
                          }

                        </strong>

                        <br />

                      </>

                    )}


                    Confidence:{" "}

                    {(
                      detection.confidence
                      *
                      100
                    ).toFixed(1)}

                    %

                    <br />


                    Latitude:{" "}

                    {Number(
                      detection.latitude
                    ).toFixed(6)}

                    <br />


                    Longitude:{" "}

                    {Number(
                      detection.longitude
                    ).toFixed(6)}

                    <br />


                    Detected:{" "}

                    {new Date(
                      detection.created_at
                    ).toLocaleString()}

                  </div>

                </div>

              </Popup>

            </Marker>

          )
        )}

      </MapContainer>

    </div>

  );

}