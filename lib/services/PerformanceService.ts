import { collection, doc, getDoc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { db } from '../firebase';

export interface PerformanceMetrics {
    workerId: string;
    employeeId: string;
    completedTasks: number;
    averageCompletionTime: number; // in hours
    satisfactionRating: number; // 1-5 scale
    tasksOnTime: number;
    totalAssigned: number;
    month: string;
    year: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface TaskPerformanceData {
    taskId: string;
    completionTime: number; // in hours
    wasOnTime: boolean;
    satisfactionRating?: number;
    completedAt: Date;
}

export class PerformanceService {
    // Get performance metrics for a specific worker and month
    static async getMonthlyPerformance(
        workerId: string,
        month: string,
        year: number
    ): Promise<PerformanceMetrics | null> {
        try {
            const docId = `${workerId}_${year}_${month}`;
            const performanceDoc = await getDoc(doc(db, 'workerPerformance', docId));

            if (performanceDoc.exists()) {
                const data = performanceDoc.data();
                return {
                    ...data,
                    createdAt: data.createdAt?.toDate() || new Date(),
                    updatedAt: data.updatedAt?.toDate() || new Date(),
                } as PerformanceMetrics;
            }

            return null;
        } catch (error) {
            console.error('Error fetching monthly performance:', error);
            throw error;
        }
    }

    // Get performance history for a worker (last 12 months)
    static async getPerformanceHistory(workerId: string): Promise<PerformanceMetrics[]> {
        try {
            const performanceQuery = query(
                collection(db, 'workerPerformance'),
                where('workerId', '==', workerId)
            );

            const snapshot = await getDocs(performanceQuery);
            const history: PerformanceMetrics[] = [];

            snapshot.forEach((doc) => {
                const data = doc.data();
                history.push({
                    ...data,
                    createdAt: data.createdAt?.toDate() || new Date(),
                    updatedAt: data.updatedAt?.toDate() || new Date(),
                } as PerformanceMetrics);
            });

            // Sort by year and month (most recent first)
            return history.sort((a, b) => {
                if (a.year !== b.year) return b.year - a.year;
                return new Date(`${b.year}-${b.month}-01`).getTime() -
                    new Date(`${a.year}-${a.month}-01`).getTime();
            });
        } catch (error) {
            console.error('Error fetching performance history:', error);
            throw error;
        }
    }

    // Update monthly performance metrics
    static async updateMonthlyPerformance(
        workerId: string,
        employeeId: string,
        taskPerformanceData: TaskPerformanceData
    ): Promise<void> {
        try {
            const completedAt = taskPerformanceData.completedAt;
            const month = completedAt.toLocaleString('default', { month: 'long' });
            const year = completedAt.getFullYear();

            const docId = `${workerId}_${year}_${month}`;
            const performanceRef = doc(db, 'workerPerformance', docId);

            // Get existing performance data
            const existingDoc = await getDoc(performanceRef);
            let currentMetrics: Partial<PerformanceMetrics> = {
                workerId,
                employeeId,
                completedTasks: 0,
                averageCompletionTime: 0,
                satisfactionRating: 0,
                tasksOnTime: 0,
                totalAssigned: 0,
                month,
                year,
            };

            if (existingDoc.exists()) {
                currentMetrics = existingDoc.data() as PerformanceMetrics;
            }

            // Update metrics with new task data
            const newCompletedTasks = currentMetrics.completedTasks! + 1;
            const newTasksOnTime = currentMetrics.tasksOnTime! + (taskPerformanceData.wasOnTime ? 1 : 0);

            // Calculate new average completion time
            const totalCompletionTime = (currentMetrics.averageCompletionTime! * currentMetrics.completedTasks!) + taskPerformanceData.completionTime;
            const newAverageCompletionTime = totalCompletionTime / newCompletedTasks;

            // Calculate new average satisfaction rating (if provided)
            let newSatisfactionRating = currentMetrics.satisfactionRating!;
            if (taskPerformanceData.satisfactionRating) {
                const totalSatisfaction = (currentMetrics.satisfactionRating! * currentMetrics.completedTasks!) + taskPerformanceData.satisfactionRating;
                newSatisfactionRating = totalSatisfaction / newCompletedTasks;
            }

            // Update the document
            const updatedMetrics: PerformanceMetrics = {
                ...currentMetrics,
                completedTasks: newCompletedTasks,
                averageCompletionTime: newAverageCompletionTime,
                satisfactionRating: newSatisfactionRating,
                tasksOnTime: newTasksOnTime,
                updatedAt: new Date(),
            } as PerformanceMetrics;

            if (!existingDoc.exists()) {
                updatedMetrics.createdAt = new Date();
            }

            await setDoc(performanceRef, updatedMetrics, { merge: true });
        } catch (error) {
            console.error('Error updating monthly performance:', error);
            throw error;
        }
    }

    // Update total assigned tasks count for a worker in a specific month
    static async updateAssignedTaskCount(
        workerId: string,
        employeeId: string,
        assignedAt: Date
    ): Promise<void> {
        try {
            const month = assignedAt.toLocaleString('default', { month: 'long' });
            const year = assignedAt.getFullYear();

            const docId = `${workerId}_${year}_${month}`;
            const performanceRef = doc(db, 'workerPerformance', docId);

            // Get existing performance data
            const existingDoc = await getDoc(performanceRef);
            let currentMetrics: Partial<PerformanceMetrics> = {
                workerId,
                employeeId,
                completedTasks: 0,
                averageCompletionTime: 0,
                satisfactionRating: 0,
                tasksOnTime: 0,
                totalAssigned: 0,
                month,
                year,
            };

            if (existingDoc.exists()) {
                currentMetrics = existingDoc.data() as PerformanceMetrics;
            }

            // Update total assigned count
            const updatedMetrics: PerformanceMetrics = {
                ...currentMetrics,
                totalAssigned: currentMetrics.totalAssigned! + 1,
                updatedAt: new Date(),
            } as PerformanceMetrics;

            if (!existingDoc.exists()) {
                updatedMetrics.createdAt = new Date();
            }

            await setDoc(performanceRef, updatedMetrics, { merge: true });
        } catch (error) {
            console.error('Error updating assigned task count:', error);
            throw error;
        }
    }

    // Calculate completion time in hours
    static calculateCompletionTime(assignedAt: Date, completedAt: Date): number {
        const timeDiff = completedAt.getTime() - assignedAt.getTime();
        return timeDiff / (1000 * 60 * 60); // Convert to hours
    }

    // Check if task was completed on time (within expected timeframe based on priority)
    static isTaskOnTime(
        assignedAt: Date,
        completedAt: Date,
        priority: string
    ): boolean {
        const completionTime = this.calculateCompletionTime(assignedAt, completedAt);

        // Expected completion times by priority (in hours)
        const expectedTimes = {
            'Critical': 4,   // 4 hours
            'High': 24,      // 1 day
            'Medium': 72,    // 3 days
            'Low': 168,      // 1 week
        };

        const expectedTime = expectedTimes[priority as keyof typeof expectedTimes] || 72;
        return completionTime <= expectedTime;
    }

    // Get current month performance metrics for dashboard
    static async getCurrentMonthPerformance(workerId: string): Promise<PerformanceMetrics | null> {
        const now = new Date();
        const month = now.toLocaleString('default', { month: 'long' });
        const year = now.getFullYear();

        return this.getMonthlyPerformance(workerId, month, year);
    }
}