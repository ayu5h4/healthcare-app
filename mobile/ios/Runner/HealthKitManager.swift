import HealthKit

class HealthKitManager {
    let store = HKHealthStore()
    
    func requestPermission() {
        let types: Set = [
            HKQuantityType.quantityType(forIdentifier: .heartRate)!
        ]
        
        store.requestAuthorization(toShare: nil, read: types) { success, error in
            print("HealthKit Permission:", success)
        }
    }
    
    func fetchHeartRate(completion: @escaping (Double) -> Void) {
        let type = HKQuantityType.quantityType(forIdentifier: .heartRate)!
        let query = HKSampleQuery(
            sampleType: type,
            predicate: nil,
            limit: 1,
            sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)]
        ) { query, samples, error in
            if let sample = samples?.first as? HKQuantitySample {
                let bpm = sample.quantity.doubleValue(for: HKUnit(from: "count/min"))
                completion(bpm)
            }
        }
        store.execute(query)
    }
}
