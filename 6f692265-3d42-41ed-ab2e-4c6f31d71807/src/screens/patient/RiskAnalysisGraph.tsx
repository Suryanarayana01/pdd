import React from 'react';
import { ArrowLeft, Calendar } from 'lucide-react';
import { Card } from '../../components/ds/Card';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine } from
'recharts';
const data = [
{
  month: 'Jan',
  risk: 20
},
{
  month: 'Feb',
  risk: 25
},
{
  month: 'Mar',
  risk: 22
},
{
  month: 'Apr',
  risk: 35
},
{
  month: 'May',
  risk: 45
},
{
  month: 'Jun',
  risk: 65
},
{
  month: 'Jul',
  risk: 82
}];

export function RiskAnalysisGraph() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Risk Trend</h1>
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <Calendar size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-12">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-brand-dark">Migraine Risk</h2>
          <p className="text-sm text-slate-500">6-month historical analysis</p>
        </div>

        <Card className="p-4 mb-6 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{
                top: 10,
                right: 0,
                left: -20,
                bottom: 0
              }}>
              
              <defs>
                <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0" />
              
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 10,
                  fill: '#64748B'
                }}
                dy={10} />
              
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 10,
                  fill: '#64748B'
                }} />
              
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                }}
                labelStyle={{
                  fontWeight: 'bold',
                  color: '#0F172A',
                  marginBottom: '4px'
                }} />
              
              <ReferenceLine
                y={75}
                stroke="#EF4444"
                strokeDasharray="3 3"
                label={{
                  position: 'insideTopLeft',
                  value: 'High Risk Threshold',
                  fill: '#EF4444',
                  fontSize: 10
                }} />
              
              <Area
                type="monotone"
                dataKey="risk"
                stroke="#14B8A6"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorRisk)" />
              
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <h3 className="text-sm font-bold text-brand-dark mb-3">
          Trend Insights
        </h3>
        <div className="space-y-3">
          <Card className="p-4 bg-rose-50 border-rose-100">
            <h4 className="text-sm font-bold text-rose-700 mb-1">
              Sharp Increase Detected
            </h4>
            <p className="text-xs text-rose-600/80">
              Risk level increased by 37% over the last two months, crossing the
              high-risk threshold in July.
            </p>
          </Card>
          <Card className="p-4">
            <h4 className="text-sm font-bold text-brand-dark mb-1">
              Correlated Factors
            </h4>
            <p className="text-xs text-slate-500">
              Increase correlates with reported higher stress levels and reduced
              sleep hours logged in June.
            </p>
          </Card>
        </div>
      </div>
    </div>);

}