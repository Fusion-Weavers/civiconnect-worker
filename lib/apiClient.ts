
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const apiClient = axios.create({
  baseURL: 'https://api.civic-report.com/v1', // Placeholder API base URL
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the auth token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('@civic_app_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Mock function to create a report
export const createReport = async (formData: any) => {
  console.log('Simulating API call to create report with data:', formData);

  // In a real app, you would use FormData to send files
  // const data = new FormData();
  // Object.keys(formData).forEach(key => {
  //   if (key === 'images' || key === 'audio') {
  //     // Append files
  //   } else {
  //     data.append(key, formData[key]);
  //   }
  // });

  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('Mock API: Report created successfully');
      resolve({ success: true, data: { id: '123', ...formData } });
    }, 1500); // Simulate network delay
  });
};

// Mock function to get all reports
export const getReports = async () => {
  console.log('Simulating API call to get reports');
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, data: [] }); // Return empty array for now
    }, 1000);
  });
};

// Mock function to get a report by ID
export const getReportById = async (id: string) => {
  console.log(`Simulating API call to get report with id: ${id}`);
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, data: { id, title: 'Mock Report' } });
    }, 500);
  });
};

// Mock function to update a report
export const updateReport = async (id: string, data: any) => {
  console.log(`Simulating API call to update report with id: ${id}`);
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, data: { id, ...data } });
    }, 1000);
  });
};

// Mock function to delete a report
export const deleteReport = async (id: string) => {
  console.log(`Simulating API call to delete report with id: ${id}`);
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true });
    }, 500);
  });
};

export default apiClient;
