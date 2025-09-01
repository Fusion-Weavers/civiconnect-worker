import NetInfo from "@react-native-community/netinfo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createReport } from "./apiClient";

const PENDING_REPORTS_KEY = "@civic_app_pending_reports";

class SyncService {
  private static instance: SyncService;
  private isOnline: boolean = true;

  private constructor() {
    this.initNetworkListener();
  }

  static getInstance(): SyncService {
    if (!SyncService.instance) {
      SyncService.instance = new SyncService();
    }
    return SyncService.instance;
  }

  private initNetworkListener(): void {
    NetInfo.addEventListener((state) => {
      const wasOnline = this.isOnline;
      this.isOnline = state.isConnected ?? false;

      if (!wasOnline && this.isOnline) {
        console.log("Connection restored, processing pending reports...");
        this.processQueue();
      }
    });
  }

  async addToQueue(report: any): Promise<void> {
    try {
      const pendingReports = await this.getQueue();
      pendingReports.push(report);
      await AsyncStorage.setItem(PENDING_REPORTS_KEY, JSON.stringify(pendingReports));
      console.log("Report added to the offline queue.");
    } catch (error) {
      console.error("Error adding report to queue:", error);
    }
  }

  async getQueue(): Promise<any[]> {
    try {
      const pendingReportsJson = await AsyncStorage.getItem(PENDING_REPORTS_KEY);
      return pendingReportsJson ? JSON.parse(pendingReportsJson) : [];
    } catch (error) {
      console.error("Error getting pending reports queue:", error);
      return [];
    }
  }

  async processQueue(): Promise<void> {
    if (!this.isOnline) {
      console.log("Device is offline, skipping queue processing.");
      return;
    }

    const pendingReports = await this.getQueue();
    if (pendingReports.length === 0) {
      return;
    }

    console.log(`Processing ${pendingReports.length} pending reports...`);

    for (const report of pendingReports) {
      try {
        const response: any = await createReport(report);
        if (response.success) {
          // Remove the successfully submitted report from the queue
          const currentQueue = await this.getQueue();
          const updatedQueue = currentQueue.filter(r => r.id !== report.id); // Assuming reports have a unique id
          await AsyncStorage.setItem(PENDING_REPORTS_KEY, JSON.stringify(updatedQueue));
          console.log(`Report ${report.id} submitted and removed from queue.`);
        }
      } catch (error) {
        console.error(`Failed to submit report ${report.id}:`, error);
        // The report remains in the queue for the next attempt
      }
    }
  }

  isOnlineNow = () => this.isOnline;
}

export const syncService = SyncService.getInstance();