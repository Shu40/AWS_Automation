import boto3

PROFILE = "default"

ACTIVE = {}
UNUSED = {}

def init_dicts():
    global ACTIVE, UNUSED
    ACTIVE = {
        "EC2_RUNNING": [],
        "EC2_STOPPED": [],
        "S3": [],
        "EBS": [],
        "ECS": [],
        "VPC": [],
        "SUBNET": [],
        "ROUTE_TABLE": [],
        "IGW": [],
        "CLOUDWATCH": [],
    }

    UNUSED = {
        "EBS": [],
        "SNAPSHOT": [],
    }

def full_scan(region):
    init_dicts()

    session = boto3.Session(profile_name=PROFILE, region_name=region)

    ec2 = session.client("ec2")
    s3 = session.client("s3")
    ecs = session.client("ecs")
    logs = session.client("logs")

    # EC2
    for r in ec2.describe_instances()["Reservations"]:
        for i in r["Instances"]:
            st = i["State"]["Name"]
            iid = i["InstanceId"]
            if st == "running":
                ACTIVE["EC2_RUNNING"].append(iid)
            elif st in ["stopped", "stopping"]:
                ACTIVE["EC2_STOPPED"].append(iid)

    # EBS
    for v in ec2.describe_volumes()["Volumes"]:
        if v["Attachments"]:
            ACTIVE["EBS"].append(v["VolumeId"])
        else:
            UNUSED["EBS"].append(v["VolumeId"])

    # SNAPSHOT
    for s in ec2.describe_snapshots(OwnerIds=["self"])["Snapshots"]:
        UNUSED["SNAPSHOT"].append(s["SnapshotId"])

    # S3 (global)
    for b in s3.list_buckets()["Buckets"]:
        ACTIVE["S3"].append(b["Name"])

    # ECS
    for c in ecs.list_clusters()["clusterArns"]:
        for s in ecs.list_services(cluster=c)["serviceArns"]:
            ACTIVE["ECS"].append(s)

    # VPC / SUBNET / ROUTE / IGW
    ACTIVE["VPC"] = [v["VpcId"] for v in ec2.describe_vpcs()["Vpcs"]]
    ACTIVE["SUBNET"] = [s["SubnetId"] for s in ec2.describe_subnets()["Subnets"]]
    ACTIVE["ROUTE_TABLE"] = [r["RouteTableId"] for r in ec2.describe_route_tables()["RouteTables"]]
    ACTIVE["IGW"] = [g["InternetGatewayId"] for g in ec2.describe_internet_gateways()["InternetGateways"]]

    # CLOUDWATCH
    ACTIVE["CLOUDWATCH"] = [g["logGroupName"] for g in logs.describe_log_groups()["logGroups"]]

    # COST (same logic)
    cost = {
        "EC2": len(ACTIVE["EC2_RUNNING"]) * 8,
        "EBS": len(ACTIVE["EBS"]) * 30 * 0.1,
        "S3": len(ACTIVE["S3"]) * 10 * 0.023,
        "ECS": len(ACTIVE["ECS"]) * 5,
        "CloudWatch": len(ACTIVE["CLOUDWATCH"]) * 1,
    }

    total = sum(cost.values())

    return {
        "active": ACTIVE,
        "unused": UNUSED,
        "cost": {
            "breakdown": cost,
            "total_usd": round(total, 2),
            "total_inr": round(total * 83, 2),
        },
        "region": region,
    }
