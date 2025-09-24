# 🔍 Debug: Worker Tasks Not Showing

## 🚨 **Current Issue**: 
- Worker `WB_KOL_PW_001` should have tasks but showing 0 results
- Tasks exist in Firebase but not appearing in app

## 📊 **Debug Steps Added:**

### **Enhanced Debugging in Tasks Screen**
The app will now log detailed information when you open the Tasks tab:

1. ✅ **Data Inspector**: Shows all reports in Firebase
2. ✅ **Multiple Query Tests**: Tests both `assignedTo.workerId` and `assignedWorkerId` patterns  
3. ✅ **Document Structure Analysis**: Shows how tasks are actually stored

### **Console Output to Look For:**
```
🔍 Searching for tasks for worker: WB_KOL_PW_001
📊 Found X reports in Firebase
📄 Task 1 (doc-id):
   AssignedTo: {...}
   AssignedWorkerId: ...
📋 Trying: assignedTo.workerId query...
Found X tasks with assignedTo.workerId
📋 Trying: assignedWorkerId query...
Found X tasks with assignedWorkerId
```

## 🗃️ **Common Task Assignment Patterns:**

### **Pattern 1: Nested Object** (Current assumption)
```json
{
  "assignedTo": {
    "workerId": "WB_KOL_PW_001",
    "departmentId": "public-works",
    "assignedAt": "2025-09-24T10:00:00Z"
  }
}
```

### **Pattern 2: Direct Field** (Alternative)
```json
{
  "assignedWorkerId": "WB_KOL_PW_001",
  "assignedAt": "2025-09-24T10:00:00Z"
}
```

### **Pattern 3: Array of Workers**
```json
{
  "assignedWorkers": ["WB_KOL_PW_001"],
  "currentWorker": "WB_KOL_PW_001"
}
```

## 🧪 **Testing Steps:**

### **Step 1: Open Tasks Tab**
1. Login as worker `WB_KOL_PW_001`
2. Go to Tasks tab
3. Check console for debug logs

### **Step 2: Analyze Console Output**
Look for these key indicators:
- How many total reports exist
- What the task structure looks like
- Which query pattern finds results

### **Step 3: Manual Firebase Check**
1. Go to Firebase Console → Firestore
2. Open `reports` collection
3. Find a task that should be assigned to `WB_KOL_PW_001`
4. Check the exact field structure

## 🔧 **Likely Solutions:**

### **If using `assignedWorkerId` (direct field):**
```javascript
where("assignedWorkerId", "==", user.employeeId)
```

### **If using nested `assignedTo.workerId`:**
```javascript
where("assignedTo.workerId", "==", user.employeeId)
```

### **If using different field name:**
```javascript
where("currentWorkerId", "==", user.employeeId)
where("worker", "==", user.employeeId)
```

## 📝 **Next Steps:**

1. **Run the app** and check console logs
2. **Share the debug output** to see what structure is being used
3. **I'll update the query** based on your actual Firebase structure

The debug version will automatically detect which pattern works and use it!