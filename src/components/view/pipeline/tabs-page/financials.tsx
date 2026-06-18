"use client";

import { IQuickQuoteTask } from "@/model/task/oppurtunity";
import { LinearGradient } from "@visx/gradient";

interface Milestone {
  name: string;
  value: number;
  amount: number;
  color: string;
  position: number;
}

export default function Financials({
  financialsData,
}: {
  financialsData: IQuickQuoteTask;
}) {
  const milestones: Milestone[] = [
    {
      name: "Contract",
      value: 10,
      amount: 262468,
      color: "#E3FF00",
      position: 0.15,
    },
    {
      name: "Design",
      value: 50,
      amount: 1312240,
      color: "#a3cc00",
      position: 0.45,
    },
    {
      name: "Install",
      value: 35,
      amount: 918638,
      color: "#738f00",
      position: 0.75,
    },
    { name: "PTO", value: 5, amount: 131234, color: "#4d6600", position: 0.95 },
  ];
  // console.log("financialsData", financialsData);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        {/* Cost Section */}
        <div className="bg-[#1A1A1A] rounded-2xl p-6 relative overflow-hidden">
          {financialsData ? (
            <>
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: `radial-gradient(circle, #FF6B00 1px, transparent 1px)`,
                  backgroundSize: "16px 16px",
                }}
              ></div>

              <h2 className="text-lg font-medium text-white mb-8">COST</h2>
              <div className="space-y-8">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-5 h-5">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-orange-500"
                        fill="currentColor"
                      >
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z" />
                      </svg>
                    </div>
                    <div className="text-[2rem] font-medium text-orange-500">
                      ${financialsData?.grossSystemCost}
                    </div>
                  </div>
                  <div className="text-xs text-neutral-500 ml-8">
                    Total Project Cost
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-5 h-5">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-orange-500"
                        fill="currentColor"
                      >
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z" />
                      </svg>
                    </div>
                    <div className="text-[2rem] font-medium text-orange-500">
                      ${financialsData?.incentiveAmount}
                    </div>
                  </div>
                  <div className="text-xs text-neutral-500 ml-8">Incentive</div>
                </div>

                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-5 h-5">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-orange-500"
                        fill="currentColor"
                      >
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z" />
                      </svg>
                    </div>
                    <div className="text-[2rem] font-medium text-orange-500">
                      ${financialsData?.netSystemCost}
                    </div>
                  </div>
                  <div className="text-xs text-neutral-500 ml-8">
                    Net Project Cost
                  </div>
                  <div className="text-[0.65rem] text-neutral-500 ml-8">
                    After TC, dep. grants, etc.
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
            <h2 className="text-2xl font-medium text-white mb-4">
            Project Cost
          </h2>
              <p className="text-xl opacity-75">
                This will populate once a quick quote has been generated
              </p>
            </>
          )}
        </div>

        {/* Profit Section */}
        <div className="bg-[#1A1A1A] rounded-2xl p-6 relative overflow-hidden">
          {financialsData ? (
            <>
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: `radial-gradient(circle, #E3FF00 1px, transparent 1px)`,
                  backgroundSize: "16px 16px",
                }}
              ></div>

              <h2 className="text-lg font-medium text-white mb-8">PROFIT</h2>
              <div className="space-y-8">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-5 h-5">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-primaryColor"
                        fill="currentColor"
                      >
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z" />
                      </svg>
                    </div>
                    <div className="text-[2rem] font-medium text-primaryColor">
                      ${financialsData?.surgeMargin}
                    </div>
                  </div>
                  <div className="text-xs text-neutral-500 ml-8">
                    Gross Margin
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-5 h-5">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-primaryColor"
                        fill="currentColor"
                      >
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z" />
                      </svg>
                    </div>
                    <div className="text-[2rem] font-medium text-primaryColor">
                      ${financialsData?.totalCommissionPayouts}
                    </div>
                  </div>
                  <div className="text-xs text-neutral-500 ml-8">
                    Revenue Share Pool
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-5 h-5">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-primaryColor"
                        fill="currentColor"
                      >
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z" />
                      </svg>
                    </div>
                    <div className="text-[2rem] font-medium text-primaryColor">
                      ${financialsData?.sellerCommission}
                    </div>
                  </div>
                  <div className="text-xs text-neutral-500 ml-8">
                    Your Commission
                  </div>
                  <div className="text-[0.65rem] text-neutral-500 ml-8">
                    All discounts apply
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-medium text-white mb-4">
                Project Profit
              </h2>
              <p className="text-xl opacity-60 h-96">
                This will populate once a quick quote has been generated
              </p>
            </>
          )}
        </div>
      </div>

      {/* Project Milestones */}
      <div className="bg-[#1A1A1A] rounded-2xl p-10 h-[600px] w-full relative overflow-hidden">
        <h2 className="text-2xl font-medium text-white mb-4">
          PROJECT MILESTONES
        </h2>
        {financialsData ? (
          <div className="relative h-[450px] w-full">
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 1200 450"
              preserveAspectRatio="xMidYMid meet"
            >
              <LinearGradient
                id="milestone-line"
                from="#E3FF00"
                to="#4d6600"
                vertical={false}
              />

              {/* Progress Line */}
              <rect
                x="100"
                y="225"
                width="1000"
                height="12"
                rx="6"
                fill="#262626"
              />
              <rect
                x="100"
                y="225"
                width="700"
                height="12"
                rx="6"
                fill="url(#milestone-line)"
              />

              {/* Triangle Markers */}
              {milestones.map((milestone, i) => (
                <g
                  key={`triangle-${milestone.name}`}
                  transform={`translate(${
                    100 + milestone.position * 1000
                  }, 225)`}
                >
                  <path
                    d={`M -10 18 L 0 35 L 10 18 Z`}
                    fill={milestone.color}
                  />
                </g>
              ))}

              {/* Labels First - To appear behind lines */}
              {milestones.map((milestone, i) => {
                const x = 100 + milestone.position * 1000;
                const y = i % 2 === 0 ? 100 : 350;

                return (
                  <g key={`label-${milestone.name}`}>
                    <text
                      x={x}
                      y={i % 2 === 0 ? y - 80 : y + 80}
                      textAnchor="middle"
                      fill={milestone.color}
                      fontSize="16"
                      fontWeight="500"
                    >
                      {milestone.name}
                    </text>
                    <text
                      x={x}
                      y={i % 2 === 0 ? y - 55 : y + 105}
                      textAnchor="middle"
                      fill="#666"
                      fontSize="14"
                    >
                      ${milestone.amount.toLocaleString()}
                    </text>
                  </g>
                );
              })}

              {/* Connecting Lines */}
              {milestones.map((milestone, i) => {
                const x = 100 + milestone.position * 1000;
                const y = i % 2 === 0 ? 100 : 350;
                return (
                  <line
                    key={`line-${milestone.name}`}
                    x1={x}
                    y1={y}
                    x2={x}
                    y2="231"
                    stroke={milestone.color}
                    strokeWidth="2"
                  />
                );
              })}

              {/* Circles */}
              {milestones.map((milestone, i) => {
                const x = 100 + milestone.position * 1000;
                const y = i % 2 === 0 ? 100 : 350;

                return (
                  <g
                    key={`circle-${milestone.name}`}
                    transform={`translate(${x}, ${y})`}
                  >
                    <circle
                      r="45"
                      fill={milestone.color}
                      className="milestone-circle"
                      filter="url(#glow)"
                    />
                    <text
                      textAnchor="middle"
                      dy="10"
                      fill={milestone.color === "#E3FF00" ? "black" : "white"}
                      fontSize="24"
                      fontWeight="500"
                    >
                      {milestone.value}%
                    </text>
                  </g>
                );
              })}

              {/* Enhanced Glow Filter */}
              <defs>
                <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="6" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
            </svg>
          </div>
        ) : (
          <p className="text-xl opacity-60 h-96">
            This will populate once a quick quote has been generated
          </p>
        )}
      </div>

      <style jsx global>{`
        .milestone-circle {
          transition: all 0.3s ease;
        }
        .milestone-circle:hover {
          r: 50;
          filter: url(#glow);
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
