import "package:flutter/material.dart";
import "package:http/http.dart" as http;
import "package:flutter/services.dart";
import "package:flutter_secure_storage/flutter_secure_storage.dart";
import "dart:convert";

void main() => runApp(PraxiaLite());

class PraxiaLite extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(home: Home());
  }
}

class Home extends StatelessWidget {
  final storage = FlutterSecureStorage();
  static const channel = MethodChannel("healthkit");

  Future<void> login() async {
    final res = await http.post(
      Uri.parse("http://10.0.2.2:8000/auth/login/"),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({
        "username": "patient1",
        "password": "password123"
      }),
    );
    final token = jsonDecode(res.body)["access"];
    await storage.write(key: "jwt", value: token);
  }

  Future<double> getHeartRate() async {
    try {
      final double result = await channel.invokeMethod("getHeartRate");
      return result;
    } on PlatformException catch (e) {
      return 0.0;
    }
  }

  Future<void> uploadVitals() async {
    final heartRate = await getHeartRate();
    final jwt = await storage.read(key: "jwt");
    
    final res = await http.post(
      Uri.parse("http://10.0.2.2:8000/vitals/"),
      headers: {
        "Authorization": "Bearer $jwt",
        "Content-Type": "application/json"
      },
      body: jsonEncode({
        "heart_rate": heartRate.toInt(),
        "bp": "120/80",
        "source": "HealthKit"
      }),
    );
    
    final data = jsonDecode(res.body);
    if (data["anomaly"] == true) {
      print("Alert: Anomaly Detected!");
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text("PraxiaLite")),
      body: Center(
        child: Column(
          children: [
            ElevatedButton(onPressed: login, child: Text("Login")),
            ElevatedButton(onPressed: uploadVitals, child: Text("Sync HealthKit")),
          ],
        ),
      ),
    );
  }
}
