import fs from 'fs';

const generateData = () => {
  const branches = [
    { id: 'b1', name: 'Downtown Toyota', city: 'Mumbai' },
    { id: 'b2', name: 'Westside Auto', city: 'Delhi' },
    { id: 'b3', name: 'East Coast Motors', city: 'Chennai' },
    { id: 'b4', name: 'Northern Lights', city: 'Chandigarh' },
    { id: 'b5', name: 'South Peak Drive', city: 'Bangalore' }
  ];

  const sales_reps = [];
  let repIdCounter = 1;
  branches.forEach(b => {
    // 1 manager per branch
    sales_reps.push({
      id: `r${repIdCounter++}`,
      name: `Manager ${b.name}`,
      branch_id: b.id,
      role: 'branch_manager',
      joined: '2023-01-15T00:00:00.000Z'
    });
    // 5 officers per branch
    for (let i = 1; i <= 5; i++) {
        sales_reps.push({
            id: `r${repIdCounter++}`,
            name: `Officer ${i} ${b.name.split(' ')[0]}`,
            branch_id: b.id,
            role: 'sales_officer',
            joined: `2024-0${Math.floor(Math.random() * 9) + 1}-01T00:00:00.000Z`
        });
    }
  });

  const sources = ["website", "walk_in", "referral", "social_media", "phone_enquiry", "auto_expo"];
  const models = ["Glanza", "Urban Cruiser", "Innova Crysta", "Fortuner", "Camry", "Vellfire"];
  
  // Weights for outcomes
  // 56% lost, rest delivered (~31%) or in-progress (~13%)
  
  const leads = [];
  const deliveries = [];
  
  let leadIdCounter = 1;
  const startDate = new Date('2025-06-01').getTime();
  const endDate = new Date('2025-12-31').getTime();

  const getRandomDate = (start, end) => new Date(start + Math.random() * (end - start)).toISOString();

  // Create exactly 510 leads
  for (let i = 0; i < 510; i++) {
    const branch = branches[Math.floor(Math.random() * branches.length)];
    const branchReps = sales_reps.filter(r => r.branch_id === branch.id && r.role === 'sales_officer');
    const assigned = branchReps[Math.floor(Math.random() * branchReps.length)];
    
    const created_at = getRandomDate(startDate, endDate - (30 * 24 * 60 * 60 * 1000));
    
    // Determine status
    const rand = Math.random();
    let finalStatus = 'new';
    if (rand < 0.56) {
      finalStatus = 'lost';
    } else if (rand < 0.873) { // 31.3% delivered, creates ~160 deliveries
      finalStatus = 'delivered';
    } else {
      const inProgress = ["contacted", "test_drive", "negotiation", "order_placed"];
      finalStatus = inProgress[Math.floor(Math.random() * inProgress.length)];
    }

    const valueMultipliers = {
        "Glanza": 800000,
        "Urban Cruiser": 1100000,
        "Innova Crysta": 2000000,
        "Fortuner": 3500000,
        "Camry": 4500000,
        "Vellfire": 9500000
    };
    
    const model = models[Math.floor(Math.random() * models.length)];
    const baseValue = valueMultipliers[model];
    const deal_value = baseValue + (Math.random() * 200000 - 100000);
    
    const status_history = [];
    status_history.push({
      status: 'new',
      timestamp: created_at,
      note: 'Lead created'
    });

    let current_time = new Date(created_at).getTime();
    
    if (finalStatus !== 'new') {
        current_time += Math.random() * 48 * 60 * 60 * 1000;
        status_history.push({
            status: 'contacted',
            timestamp: new Date(current_time).toISOString(),
            note: 'Initial contact made'
        });
        
        if (finalStatus === 'lost') {
            status_history.push({
                status: 'lost',
                timestamp: new Date(current_time + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
                note: 'Lost'
            });
        }
    }

    if (!['new', 'contacted', 'lost'].includes(finalStatus)) {
        current_time += Math.random() * 5 * 24 * 60 * 60 * 1000;
        status_history.push({
            status: 'test_drive',
            timestamp: new Date(current_time).toISOString(),
            note: 'Test drive complete'
        });
    }

    if (!['new', 'contacted', 'test_drive', 'lost'].includes(finalStatus)) {
        current_time += Math.random() * 7 * 24 * 60 * 60 * 1000;
        status_history.push({
            status: 'negotiation',
            timestamp: new Date(current_time).toISOString(),
            note: 'In negotiation'
        });
    }

    if (!['new', 'contacted', 'test_drive', 'negotiation', 'lost'].includes(finalStatus)) {
        current_time += Math.random() * 3 * 24 * 60 * 60 * 1000;
        status_history.push({
            status: 'order_placed',
            timestamp: new Date(current_time).toISOString(),
            note: 'Order confirmed'
        });
    }

    if (finalStatus === 'delivered') {
        current_time += Math.random() * 14 * 24 * 60 * 60 * 1000;
        status_history.push({
            status: 'delivered',
            timestamp: new Date(current_time).toISOString(),
            note: 'Vehicle delivered'
        });
        
        const latestTime = status_history[status_history.length - 2].timestamp; // order_placed time
        deliveries.push({
            lead_id: `L${String(leadIdCounter).padStart(4, '0')}`,
            order_date: latestTime,
            delivery_date: new Date(current_time).toISOString(),
            days_to_deliver: Math.floor((current_time - new Date(latestTime).getTime()) / (24*60*60*1000)),
            delay_reason: null
        });
    }
    
    // Simulate some cold leads (old last activity)
    let last_activity_at = status_history[status_history.length - 1].timestamp;

    leads.push({
      id: `L${String(leadIdCounter++).padStart(4, '0')}`,
      customer_name: `Customer ${leadIdCounter}`,
      source: sources[Math.floor(Math.random() * sources.length)],
      model_interested: model,
      status: finalStatus,
      assigned_to: assigned.id,
      branch_id: branch.id,
      created_at: created_at,
      last_activity_at: last_activity_at,
      deal_value: Math.round(deal_value),
      lost_reason: finalStatus === 'lost' ? 'Price too high' : null,
      expected_close_date: new Date(current_time + 30*24*60*60*1000).toISOString(),
      status_history: status_history
    });
  }

  const targets = [];
  const months = ["2025-06", "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12"];
  branches.forEach(b => {
    months.forEach(m => {
        targets.push({
            branch_id: b.id,
            month: m,
            target_units: Math.floor(Math.random() * 10) + 5,
            target_revenue: Math.floor(Math.random() * 20000000) + 10000000
        });
    });
  });

  const data = {
    branches,
    sales_reps,
    leads,
    targets,
    deliveries
  };

  fs.mkdirSync('data', { recursive: true });
  fs.writeFileSync('data/dealership_data.json', JSON.stringify(data, null, 2));
  console.log("Data generated: " + leads.length + " leads, " + deliveries.length + " deliveries.");
};

generateData();
