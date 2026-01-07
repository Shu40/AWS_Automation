import boto3

REGION = "us-west-2"   # 🔴 YAHI SABSE IMPORTANT
PROFILE = "default"    # agar alag profile hai to naam likho

session = boto3.Session(profile_name=PROFILE, region_name=REGION)
ec2 = session.client("ec2")

stopped_instances = []

def scan_ec2():
    print(f"\n🔍 Scanning EC2 in region: {REGION}\n")

    response = ec2.describe_instances()

    for res in response["Reservations"]:
        for inst in res["Instances"]:
            instance_id = inst["InstanceId"]
            state = inst["State"]["Name"]

            print(f"Found EC2 → {instance_id} | State: {state}")

            if state == "stopped":
                stopped_instances.append(instance_id)


if __name__ == "__main__":
    scan_ec2()

    print("\n📊 REPORT")
    print("Stopped EC2:", stopped_instances or "None")

    if not stopped_instances:
        print("\n❌ No stopped EC2 found — exiting safely")
        exit()

    choice = input("\n❓ Delete stopped EC2? (yes/no): ").lower()

    if choice == "yes":
        ec2.terminate_instances(InstanceIds=stopped_instances)
        print(f"\n❌ Deleted EC2: {stopped_instances}")
    else:
        print("\n🛑 Delete cancelled")
