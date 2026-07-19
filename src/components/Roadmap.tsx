import React, { useState } from "react";
import { 
  CheckSquare, 
  Square, 
  MapPin, 
  User, 
  Key, 
  PlayCircle, 
  CheckCircle2, 
  ExternalLink,
  ChevronRight,
  BookOpen,
  Info
} from "lucide-react";

export default function Roadmap() {
  const [checklist, setChecklist] = useState<{ [key: string]: boolean }>({
    "gemini-api": false,
    "storefront": false,
    "n8n-create": false,
    "gmail-connect": false,
    "sheet-headers": false,
    "n8n-activate": false,
    "backup-script": false,
    "staff-sheet": false,
    "staff-status": false,
    "share-link": false,
    "firebase-proj": false,
    "firebase-db": false,
    "mobile-deploy": false,
  });

  const toggleCheck = (id: string) => {
    setChecklist(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const totalTasks = Object.keys(checklist).length;
  const completedTasks = Object.values(checklist).filter(Boolean).length;
  const progressPercent = Math.round((completedTasks / totalTasks) * 100);

  return (
    <div className="bg-slate-50 min-h-screen pb-16 font-sans">
      {/* Sub header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <span className="text-[10px] uppercase font-bold text-orange-500 tracking-widest font-mono">
            Interactive Implementation Guide
          </span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-1">Setup Roadmap & Business Metadata</h2>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Week by Week lists */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Progress Tracker Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-slate-900 text-sm">System Deployment Progress</h3>
              <span className="font-mono text-sm font-bold text-orange-500">{progressPercent}% Done</span>
            </div>
            
            {/* Visual Progress Meter */}
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-orange-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            <p className="text-[11px] text-slate-500 mt-2 font-medium">
              {completedTasks} of {totalTasks} checklist milestones cleared. Let's launch Bright Tach & Accessories!
            </p>
          </div>

          {/* Week 1 Section */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                <span className="bg-orange-100 text-orange-800 text-xs px-2.5 py-0.5 rounded font-bold font-mono">Week 1</span>
                <span>Launch the Storefront Brand Website</span>
              </h4>
              <span className="text-xs text-slate-500">Est. Time: 2 Hours</span>
            </div>

            <div className="space-y-3.5 text-xs text-slate-700">
              {/* Task 1 */}
              <div 
                onClick={() => toggleCheck("gemini-api")}
                className="flex items-start space-x-3 cursor-pointer select-none group"
              >
                {checklist["gemini-api"] ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <Square className="h-5 w-5 text-slate-300 group-hover:text-orange-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold text-slate-900">Get your Gemini API Key from Google AI Studio</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">Visit aistudio.google.com and generate a free API key under your Google Account.</p>
                </div>
              </div>

              {/* Task 2 */}
              <div 
                onClick={() => toggleCheck("storefront")}
                className="flex items-start space-x-3 cursor-pointer select-none group"
              >
                {checklist["storefront"] ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <Square className="h-5 w-5 text-slate-300 group-hover:text-orange-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold text-slate-900">Save, customize and drag-and-drop to Netlify</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">Save the generated storefront HTML/JS files, test them locally, and deploy to Netlify for a live shareable URL.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Week 2 Section */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                <span className="bg-orange-100 text-orange-800 text-xs px-2.5 py-0.5 rounded font-bold font-mono">Week 2</span>
                <span>Set Up Order Automation Pipelines</span>
              </h4>
              <span className="text-xs text-slate-500">Est. Time: 3 Hours</span>
            </div>

            <div className="space-y-3.5 text-xs text-slate-700">
              {/* n8n Account */}
              <div onClick={() => toggleCheck("n8n-create")} className="flex items-start space-x-3 cursor-pointer select-none group">
                {checklist["n8n-create"] ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <Square className="h-5 w-5 text-slate-300 group-hover:text-orange-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold text-slate-900">Create a free n8n account and import template</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">Load the prebuilt n8n template: "Extract purchase orders from Gmail using Gemini AI".</p>
                </div>
              </div>

              {/* Gmail Connection */}
              <div onClick={() => toggleCheck("gmail-connect")} className="flex items-start space-x-3 cursor-pointer select-none group">
                {checklist["gmail-connect"] ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <Square className="h-5 w-5 text-slate-300 group-hover:text-orange-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold text-slate-900">Authenticate Gmail Credentials</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">Allow n8n triggers to read incoming messages subject-labeled 'Order Receipt'.</p>
                </div>
              </div>

              {/* Google Sheets */}
              <div onClick={() => toggleCheck("sheet-headers")} className="flex items-start space-x-3 cursor-pointer select-none group">
                {checklist["sheet-headers"] ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <Square className="h-5 w-5 text-slate-300 group-hover:text-orange-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold text-slate-900">Format Google Sheet Header Row</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">Create columns: Timestamp, Order ID, Customer Name, Phone, Product, Quantity, Total Amount, Address, Method, Status.</p>
                </div>
              </div>

              {/* Activate n8n */}
              <div onClick={() => toggleCheck("n8n-activate")} className="flex items-start space-x-3 cursor-pointer select-none group">
                {checklist["n8n-activate"] ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <Square className="h-5 w-5 text-slate-300 group-hover:text-orange-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold text-slate-900">Activate n8n Pipeline & Paste Gemini API Key</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">Input your AI Studio credential key and toggle the pipeline into 'Active'. Test with a dummy email.</p>
                </div>
              </div>

              {/* Deploy backup script */}
              <div onClick={() => toggleCheck("backup-script")} className="flex items-start space-x-3 cursor-pointer select-none group">
                {checklist["backup-script"] ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <Square className="h-5 w-5 text-slate-300 group-hover:text-orange-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold text-slate-900">Configure System 4 (Backup Robot) in Apps Script</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">Copy the Google Apps Script code from the CRM tab and save it as an hourly trigger inside your spreadsheet.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Week 3 Section */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                <span className="bg-orange-100 text-orange-800 text-xs px-2.5 py-0.5 rounded font-bold font-mono">Week 3</span>
                <span>Train Shop Staff & Share link</span>
              </h4>
              <span className="text-xs text-slate-500">Est. Time: 1 Hour</span>
            </div>

            <div className="space-y-3.5 text-xs text-slate-700">
              <div onClick={() => toggleCheck("staff-sheet")} className="flex items-start space-x-3 cursor-pointer select-none group">
                {checklist["staff-sheet"] ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <Square className="h-5 w-5 text-slate-300 group-hover:text-orange-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold text-slate-900">Show assistants how to monitor the Sheet row entries</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">Ensure store operators keep the active spreadsheet bookmarked on their computers at Shop B33.</p>
                </div>
              </div>

              <div onClick={() => toggleCheck("staff-status")} className="flex items-start space-x-3 cursor-pointer select-none group">
                {checklist["staff-status"] ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <Square className="h-5 w-5 text-slate-300 group-hover:text-orange-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold text-slate-900">Demonstrate 'Shipped' and 'Delivered' updates</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">Teach staff to update status values when handing devices over to Lusaka courier drivers.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Handy business info details */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider font-mono">Bright Tach Core Metadata</h4>
            
            <div className="space-y-3 text-xs">
              <div className="flex items-start space-x-2.5">
                <User className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-800">Owner & Operator</p>
                  <p className="text-slate-500 text-[11px]">Bright Chinyanta</p>
                </div>
              </div>

              <div className="flex items-start space-x-2.5">
                <MapPin className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-800">Store Address</p>
                  <p className="text-slate-500 text-[11px]">Simon Mwewa Lane New Market, Shop B33, Lusaka, Zambia</p>
                </div>
              </div>

              <div className="flex items-start space-x-2.5">
                <Key className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-800">Mobile Money Number</p>
                  <p className="text-slate-500 text-[11px] font-mono">0979762983 (Bright Chinyanta)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 space-y-3 text-xs leading-relaxed">
            <h4 className="font-bold text-orange-400 font-mono text-xs">Need Assistance?</h4>
            <p className="text-slate-300 text-[11px]">
              This whole interface is an interactive hub. You can browse devices as a customer, click place order to trigger the virtual logs, manage statuses, and test the real Gemini sales robot chatbot!
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
