import React, { useState } from 'react';
import { Calculator, AlertTriangle, FileText, BarChart3, Users, HelpCircle } from 'lucide-react';

// Medical data and calculations
const drugInteractions = [
  {
    drug_class: "Non-selective MAOIs",
    tier: "RED",
    risk: "Contraindicated",
    mechanism: "Blocks breakdown of levodopa-derived dopamine",
    action: "Absolute contraindication. Stop MAOI 2+ weeks before MP.",
    examples: "phenelzine, tranylcypromine"
  },
  {
    drug_class: "MAO-B inhibitors",
    tier: "AMBER",
    risk: "Caution required",
    mechanism: "May enhance L-DOPA effects",
    action: "Monitor closely, consider dose reduction",
    examples: "selegiline, rasagiline"
  },
  {
    drug_class: "COMT inhibitors",
    tier: "AMBER",
    risk: "Caution required",
    mechanism: "Prolongs L-DOPA effect",
    action: "May need MP dose adjustment",
    examples: "entacapone, tolcapone"
  },
  {
    drug_class: "Antipsychotics",
    tier: "RED",
    risk: "Contraindicated",
    mechanism: "Blocks dopamine receptors",
    action: "Avoid typical antipsychotics",
    examples: "haloperidol, chlorpromazine"
  },
  {
    drug_class: "Iron supplements",
    tier: "GREEN",
    risk: "Monitor only",
    mechanism: "May reduce absorption",
    action: "Take 2+ hours apart",
    examples: "ferrous sulfate, iron bisglycinate"
  }
];

// Core calculation functions
const calculateEstimate = (grams, ldopaPercent, weightKg) => {
  const estBest = grams * 1000 * (ldovaPercent / 100);
  const estLow = estBest * 0.5;
  const estHigh = estBest * 1.5;
  const mgkg = weightKg ? estBest / weightKg : null;
  
  return {
    est_low: Math.round(estLow),
    est_best: Math.round(estBest),
    est_high: Math.round(estHigh),
    mgkg: mgkg ? Math.round(mgkg * 10) / 10 : null
  };
};

const calculateRiskGrade = (estimate, hasAbsContra, hasRelContra, hasQualityRisk) => {
  if (hasAbsContra) return "RED";
  if (estimate.mgkg > 6 || hasQualityRisk || hasRelContra) return "AMBER";
  return "GREEN";
};

// Risk Badge Component
const RiskBadge = ({ grade }) => {
  const colors = {
    RED: "bg-red-100 text-red-800 border-red-300",
    AMBER: "bg-yellow-100 text-yellow-800 border-yellow-300",
    GREEN: "bg-green-100 text-green-800 border-green-300"
  };
  
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${colors[grade] || 'bg-gray-100 text-gray-800 border-gray-300'}`}>
      {grade || 'Not Assessed'}
    </span>
  );
};

// How to Use Tab
const HowToUseTab = () => (
  <div className="max-w-4xl mx-auto p-6">
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
      <h2 className="text-xl font-bold text-red-800 mb-2">⚠️ HEALTHCARE PROFESSIONALS ONLY</h2>
      <p className="text-red-700">This tool is for qualified healthcare providers only. Not for patient self-medication.</p>
    </div>
    
    <h1 className="text-3xl font-bold mb-6">MP Safety & Dose Companion</h1>
    
    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-white rounded-lg border p-4">
        <h3 className="text-lg font-semibold mb-3">Risk Grading System</h3>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <RiskBadge grade="RED" />
            <span>Contraindicated - Do not use</span>
          </div>
          <div className="flex items-center gap-2">
            <RiskBadge grade="AMBER" />
            <span>Caution required - Monitor closely</span>
          </div>
          <div className="flex items-center gap-2">
            <RiskBadge grade="GREEN" />
            <span>Proceed with standard monitoring</span>
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg border p-4">
        <h3 className="text-lg font-semibold mb-3">Tool Features</h3>
        <ul className="space-y-1 text-sm">
          <li>• Dose calculator with L-DOPA estimation</li>
          <li>• Drug interaction checker</li>
          <li>• SOAP note generation</li>
          <li>• Patient tracking templates</li>
          <li>• CSV data analysis</li>
        </ul>
      </div>
    </div>
  </div>
);

// Calculator Tab
const CalculatorTab = ({ onRiskUpdate }) => {
  const [formData, setFormData] = useState({
    productName: '',
    form: 'Seed powder',
    dailyDose: '',
    ldopaPercent: 5,
    weightKg: '',
    hasAbsContra: false,
    hasRelContra: false,
    hasQualityRisk: false
  });
  
  const [results, setResults] = useState(null);
  
  const handleCalculate = () => {
    if (!formData.dailyDose) return;
    
    const estimate = calculateEstimate(
      parseFloat(formData.dailyDose),
      formData.ldopaPercent,
      formData.weightKg ? parseFloat(formData.weightKg) : null
    );
    
    const grade = calculateRiskGrade(
      estimate,
      formData.hasAbsContra,
      formData.hasRelContra,
      formData.hasQualityRisk
    );
    
    const riskReasons = [];
    if (formData.hasAbsContra) riskReasons.push('Absolute contraindication');
    if (formData.hasRelContra) riskReasons.push('Relative contraindication');
    if (formData.hasQualityRisk) riskReasons.push('Quality risk');
    if (estimate.mgkg > 6) riskReasons.push('High exposure (>6mg/kg)');
    
    const result = { ...estimate, grade, reasons: riskReasons };
    setResults(result);
    
    onRiskUpdate({
      grade,
      reasons: riskReasons,
      hasAbsoluteContraindication: formData.hasAbsContra,
      hasRelativeContraindication: formData.hasRelContra,
      hasQualityRisk: formData.hasQualityRisk,
      hasHighExposure: estimate.mgkg > 6
    });
  };
  
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">L-DOPA Dose Calculator</h2>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="bg-white rounded-lg border p-4">
          <h3 className="text-lg font-semibold mb-4">Product Information</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Product Name</label>
              <input
                type="text"
                className="w-full border rounded-md px-3 py-2"
                value={formData.productName}
                onChange={(e) => setFormData({...formData, productName: e.target.value})}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Form</label>
              <select
                className="w-full border rounded-md px-3 py-2"
                value={formData.form}
                onChange={(e) => setFormData({...formData, form: e.target.value})}
              >
                <option>Seed powder</option>
                <option>Extract</option>
                <option>Capsule</option>
                <option>Other</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Daily Dose (grams)</label>
              <input
                type="number"
                step="0.1"
                className="w-full border rounded-md px-3 py-2"
                value={formData.dailyDose}
                onChange={(e) => setFormData({...formData, dailyDose: e.target.value})}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">L-DOPA % (default 5%)</label>
              <input
                type="number"
                step="0.1"
                className="w-full border rounded-md px-3 py-2"
                value={formData.ldopaPercent}
                onChange={(e) => setFormData({...formData, ldopaPercent: parseFloat(e.target.value)})}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Patient Weight (kg, optional)</label>
              <input
                type="number"
                className="w-full border rounded-md px-3 py-2"
                value={formData.weightKg}
                onChange={(e) => setFormData({...formData, weightKg: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">Safety Flags</h4>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.hasAbsContra}
                  onChange={(e) => setFormData({...formData, hasAbsContra: e.target.checked})}
                />
                <span className="text-sm">Absolute contraindication</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.hasRelContra}
                  onChange={(e) => setFormData({...formData, hasRelContra: e.target.checked})}
                />
                <span className="text-sm">Relative contraindication</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.hasQualityRisk}
                  onChange={(e) => setFormData({...formData, hasQualityRisk: e.target.checked})}
                />
                <span className="text-sm">Quality/source risk</span>
              </label>
            </div>
            
            <button
              onClick={handleCalculate}
              className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700"
            >
              Calculate Estimate
            </button>
          </div>
        </div>
        
        {/* Results */}
        <div className="bg-white rounded-lg border p-4">
          <h3 className="text-lg font-semibold mb-4">Calculation Results</h3>
          
          {results ? (
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Risk Assessment</h4>
                <RiskBadge grade={results.grade} />
                {results.reasons.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm text-gray-600">Risk factors:</p>
                    <ul className="text-sm text-gray-800">
                      {results.reasons.map((reason, idx) => (
                        <li key={idx}>• {reason}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Estimated L-DOPA Content</h4>
                <div className="bg-gray-50 p-3 rounded">
                  <p><strong>Best estimate:</strong> {results.est_best}mg/day</p>
                  <p><strong>Range:</strong> {results.est_low}-{results.est_high}mg/day</p>
                  {results.mgkg && (
                    <p><strong>Exposure:</strong> {results.mgkg}mg/kg/day</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">Enter dose information and click calculate</p>
          )}
        </div>
      </div>
    </div>
  );
};

// Interactions Tab
const InteractionsTab = ({ onRiskUpdate }) => {
  const [selectedDrugs, setSelectedDrugs] = useState([]);
  const [unlistedMeds, setUnlistedMeds] = useState('');
  
  const handleDrugToggle = (drugClass) => {
    const newSelected = selectedDrugs.includes(drugClass)
      ? selectedDrugs.filter(d => d !== drugClass)
      : [...selectedDrugs, drugClass];
    
    setSelectedDrugs(newSelected);
    
    // Update risk assessment
    const hasRed = newSelected.some(drug => 
      drugInteractions.find(d => d.drug_class === drug)?.tier === 'RED'
    );
    const hasAmber = newSelected.some(drug => 
      drugInteractions.find(d => d.drug_class === drug)?.tier === 'AMBER'
    );
    
    onRiskUpdate({
      hasAbsoluteContraindication: hasRed,
      hasRelativeContraindication: hasAmber,
      hasUnlistedMeds: unlistedMeds.trim().length > 0
    });
  };
  
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Drug Interaction Checker</h2>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border p-4">
          <h3 className="text-lg font-semibold mb-4">Select Concurrent Medications</h3>
          
          <div className="space-y-3">
            {drugInteractions.map((drug) => (
              <label key={drug.drug_class} className="flex items-start gap-3 p-2 border rounded hover:bg-gray-50">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={selectedDrugs.includes(drug.drug_class)}
                  onChange={() => handleDrugToggle(drug.drug_class)}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{drug.drug_class}</span>
                    <RiskBadge grade={drug.tier} />
                  </div>
                  <p className="text-sm text-gray-600">{drug.examples}</p>
                </div>
              </label>
            ))}
          </div>
          
          <div className="mt-4">
            <label className="block text-sm font-medium mb-2">Other medications not listed above</label>
            <textarea
              className="w-full border rounded-md px-3 py-2 h-20"
              placeholder="List any other medications..."
              value={unlistedMeds}
              onChange={(e) => setUnlistedMeds(e.target.value)}
            />
          </div>
        </div>
        
        <div className="bg-white rounded-lg border p-4">
          <h3 className="text-lg font-semibold mb-4">Interaction Summary</h3>
          
          {selectedDrugs.length > 0 ? (
            <div className="space-y-4">
              {selectedDrugs.map((drugClass) => {
                const drug = drugInteractions.find(d => d.drug_class === drugClass);
                return (
                  <div key={drugClass} className="border-l-4 border-gray-200 pl-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">{drug.drug_class}</span>
                      <RiskBadge grade={drug.tier} />
                    </div>
                    <p className="text-sm text-gray-700 mb-1">{drug.mechanism}</p>
                    <p className="text-sm font-medium text-blue-700">{drug.action}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500">Select medications above to see interaction details</p>
          )}
          
          {unlistedMeds.trim() && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-sm font-medium text-yellow-800">Additional medications noted:</p>
              <p className="text-sm text-yellow-700">{unlistedMeds}</p>
              <p className="text-sm text-yellow-600 mt-1">Consult drug references for MP interactions</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// SOAP Note Tab
const SoapNoteTab = ({ riskData }) => {
  const [patientName, setPatientName] = useState('');
  const [mpDetails, setMpDetails] = useState('');
  
  const generateSoapNote = () => {
    const note = `SOAP NOTE - Mucuna pruriens Assessment

SUBJECTIVE:
Patient: ${patientName || '[Patient Name]'}
Patient with Parkinson's disease considering Mucuna pruriens (${mpDetails || '[MP product details]'}) due to cost/access considerations.

OBJECTIVE:
MP Assessment completed using clinical decision support tool.
Risk Grade: ${riskData.grade || 'Not assessed'}
${riskData.reasons?.length ? 'Risk Factors: ' + riskData.reasons.join(', ') : 'No specific risk factors identified'}

ASSESSMENT:
${riskData.grade === 'RED' ? 'HIGH RISK - Contraindicated for use' :
  riskData.grade === 'AMBER' ? 'MODERATE RISK - Caution required with close monitoring' :
  riskData.grade === 'GREEN' ? 'LOW RISK - Standard monitoring recommended' :
  'Risk assessment incomplete'}

PLAN:
${riskData.grade === 'RED' ? '- Do not initiate MP therapy\n- Address contraindications\n- Consider alternative treatments' :
  riskData.grade === 'AMBER' ? '- Proceed with caution if benefits outweigh risks\n- Enhanced monitoring protocol\n- Patient education on warning signs' :
  '- Standard monitoring and follow-up\n- Patient education on proper use\n- Regular assessment of response'}

Date: ${new Date().toLocaleDateString()}
Provider: [Provider Name]
`;
    
    const blob = new Blob([note], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MP_SOAP_Note_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">SOAP Note Generator</h2>
      
      <div className="bg-white rounded-lg border p-4 mb-4">
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">Patient Name</label>
            <input
              type="text"
              className="w-full border rounded-md px-3 py-2"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">MP Product Details</label>
            <input
              type="text"
              className="w-full border rounded-md px-3 py-2"
              value={mpDetails}
              onChange={(e) => setMpDetails(e.target.value)}
            />
          </div>
        </div>
        
        <div className="mb-4">
          <h3 className="font-medium mb-2">Current Risk Assessment</h3>
          <div className="flex items-center gap-4">
            <RiskBadge grade={riskData.grade} />
            {riskData.reasons?.length > 0 && (
              <span className="text-sm text-gray-600">
                Factors: {riskData.reasons.join(', ')}
              </span>
            )}
          </div>
        </div>
        
        <button
          onClick={generateSoapNote}
          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
        >
          Download SOAP Note
        </button>
      </div>
    </div>
  );
};

// Simple Tracker Tab
const TrackerTab = () => {
  const downloadTemplate = () => {
    const csvContent = `Date,Time_Period,MP_Dose_g,ON_Duration_min,ON_Latency_min,Side_Effects,Notes
${new Date().toISOString().split('T')[0]},Morning,,,,,
${new Date().toISOString().split('T')[0]},Afternoon,,,,,
${new Date().toISOString().split('T')[0]},Evening,,,,,`;
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'MP_Tracking_Template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Patient Tracker</h2>
      
      <div className="bg-white rounded-lg border p-4">
        <h3 className="text-lg font-semibold mb-4">Tracking Template</h3>
        <p className="text-gray-600 mb-4">
          Download a CSV template for patient tracking. Record daily MP doses, response times, and side effects.
        </p>
        
        <button
          onClick={downloadTemplate}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Download Tracking Template
        </button>
      </div>
    </div>
  );
};

// CSV Review Tab (simplified)
const CsvReviewTab = () => {
  const [csvData, setCsvData] = useState(null);
  
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const lines = text.split('\n').filter(line => line.trim());
      const headers = lines[0].split(',');
      const data = lines.slice(1).map(line => line.split(','));
      
      setCsvData({
        headers,
        data,
        rowCount: data.length
      });
    };
    reader.readAsText(file);
  };
  
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">CSV Data Review</h2>
      
      <div className="bg-white rounded-lg border p-4">
        <h3 className="text-lg font-semibold mb-4">Upload Patient Tracking Data</h3>
        
        <div className="mb-4">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="w-full border rounded-md px-3 py-2"
          />
        </div>
        
        {csvData && (
          <div className="mt-4">
            <h4 className="font-medium mb-2">Data Summary</h4>
            <p className="text-sm text-gray-600 mb-2">Rows: {csvData.rowCount}</p>
            <p className="text-sm text-gray-600 mb-2">Columns: {csvData.headers.join(', ')}</p>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm border">
                <thead>
                  <tr className="bg-gray-50">
                    {csvData.headers.map((header, idx) => (
                      <th key={idx} className="border px-2 py-1 text-left">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {csvData.data.slice(0, 5).map((row, idx) => (
                    <tr key={idx}>
                      {row.map((cell, cellIdx) => (
                        <td key={cellIdx} className="border px-2 py-1">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {csvData.data.length > 5 && (
              <p className="text-sm text-gray-500 mt-2">Showing first 5 rows of {csvData.rowCount}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Main App Component
export default function App() {
  const [activeTab, setActiveTab] = useState('how-to-use');
  const [riskData, setRiskData] = useState({
    grade: null,
    reasons: [],
    hasAbsoluteContraindication: false,
    hasRelativeContraindication: false,
    hasQualityRisk: false,
    hasHighExposure: false,
    hasUnlistedMeds: false
  });
  
  const updateRiskData = (newRiskData) => {
    setRiskData(prev => ({ ...prev, ...newRiskData }));
  };
  
  const tabs = [
    { id: 'how-to-use', name: 'How to Use', icon: HelpCircle },
    { id: 'calculator', name: 'Calculator', icon: Calculator },
    { id: 'interactions', name: 'Interactions', icon: AlertTriangle },
    { id: 'soap', name: 'SOAP Note', icon: FileText },
    { id: 'tracker', name: 'Tracker', icon: Users },
    { id: 'csv-review', name: 'CSV Review', icon: BarChart3 }
  ];
  
  const renderActiveTab = () => {
    switch (activeTab) {
      case 'how-to-use': return <HowToUseTab />;
      case 'calculator': return <CalculatorTab onRiskUpdate={updateRiskData} />;
      case 'interactions': return <InteractionsTab onRiskUpdate={updateRiskData} />;
      case 'soap': return <SoapNoteTab riskData={riskData} />;
      case 'tracker': return <TrackerTab />;
      case 'csv-review': return <CsvReviewTab />;
      default: return <HowToUseTab />;
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-xl font-bold text-gray-900">MP Safety & Dose Companion</h1>
            <div className="text-sm text-gray-500">Healthcare Professionals Only</div>
          </div>
        </div>
      </header>
      
      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3 py-4 text-sm font-medium whitespace-nowrap border-b-2 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.name}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
      
      {/* Main Content */}
      <main className="py-6">
        {renderActiveTab()}
      </main>
      
      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <p className="text-sm text-gray-600 text-center">
            Clinical decision support tool. Not a substitute for professional medical judgment.
          </p>
        </div>
      </footer>
    </div>
  );
}