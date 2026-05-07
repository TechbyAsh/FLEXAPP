import { CfnOutput, Stack, StackProps } from 'aws-cdk-lib';
import { AttributeType, BillingMode, ProjectionType, Table } from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';
import { FlexEnvironmentConfig } from '../config/environments';

export interface DynamoDbStackProps extends StackProps {
  readonly config: FlexEnvironmentConfig;
}

export class DynamoDbStack extends Stack {
  readonly usersTable: Table;
  readonly habitsTable: Table;
  readonly nutritionTable: Table;
  readonly journalTable: Table;
  readonly workoutsTable: Table;

  constructor(scope: Construct, id: string, props: DynamoDbStackProps) {
    super(scope, id, props);

    const { config } = props;

    this.usersTable = new Table(this, 'FlexUsersTable', {
      tableName: `${config.resourcePrefix}-users`,
      partitionKey: { name: 'userId', type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
      pointInTimeRecoverySpecification: {
        pointInTimeRecoveryEnabled: true,
      },
      removalPolicy: config.removalPolicy,
    });

    this.usersTable.addGlobalSecondaryIndex({
      indexName: 'EmailIndex',
      partitionKey: { name: 'email', type: AttributeType.STRING },
      projectionType: ProjectionType.ALL,
    });

    this.habitsTable = new Table(this, 'FlexHabitsTable', {
      tableName: `${config.resourcePrefix}-habits`,
      partitionKey: { name: 'userId', type: AttributeType.STRING },
      sortKey: { name: 'sortKey', type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
      pointInTimeRecoverySpecification: {
        pointInTimeRecoveryEnabled: true,
      },
      timeToLiveAttribute: 'expiresAt',
      removalPolicy: config.removalPolicy,
    });

    this.habitsTable.addGlobalSecondaryIndex({
      indexName: 'CategoryIndex',
      partitionKey: { name: 'userId', type: AttributeType.STRING },
      sortKey: { name: 'categorySortKey', type: AttributeType.STRING },
      projectionType: ProjectionType.ALL,
    });

    this.habitsTable.addGlobalSecondaryIndex({
      indexName: 'CompletionDateIndex',
      partitionKey: { name: 'userId', type: AttributeType.STRING },
      sortKey: { name: 'completionDate', type: AttributeType.STRING },
      projectionType: ProjectionType.ALL,
    });

    this.nutritionTable = new Table(this, 'FlexNutritionTable', {
      tableName: `${config.resourcePrefix}-nutrition`,
      partitionKey: { name: 'userId', type: AttributeType.STRING },
      sortKey: { name: 'sortKey', type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
      pointInTimeRecoverySpecification: {
        pointInTimeRecoveryEnabled: true,
      },
      removalPolicy: config.removalPolicy,
    });

    this.nutritionTable.addGlobalSecondaryIndex({
      indexName: 'DateIndex',
      partitionKey: { name: 'userId', type: AttributeType.STRING },
      sortKey: { name: 'dateSortKey', type: AttributeType.STRING },
      projectionType: ProjectionType.ALL,
    });

    this.nutritionTable.addGlobalSecondaryIndex({
      indexName: 'FoodNameIndex',
      partitionKey: { name: 'userId', type: AttributeType.STRING },
      sortKey: { name: 'foodName', type: AttributeType.STRING },
      projectionType: ProjectionType.ALL,
    });

    this.journalTable = new Table(this, 'FlexJournalTable', {
      tableName: `${config.resourcePrefix}-journal`,
      partitionKey: { name: 'userId', type: AttributeType.STRING },
      sortKey: { name: 'sortKey', type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
      pointInTimeRecoverySpecification: {
        pointInTimeRecoveryEnabled: true,
      },
      timeToLiveAttribute: 'expiresAt',
      removalPolicy: config.removalPolicy,
    });

    this.journalTable.addGlobalSecondaryIndex({
      indexName: 'DateIndex',
      partitionKey: { name: 'userId', type: AttributeType.STRING },
      sortKey: { name: 'dateSortKey', type: AttributeType.STRING },
      projectionType: ProjectionType.ALL,
    });

    this.journalTable.addGlobalSecondaryIndex({
      indexName: 'PrivacyIndex',
      partitionKey: { name: 'userId', type: AttributeType.STRING },
      sortKey: { name: 'privacySortKey', type: AttributeType.STRING },
      projectionType: ProjectionType.ALL,
    });

    this.workoutsTable = new Table(this, 'FlexWorkoutsTable', {
      tableName: `${config.resourcePrefix}-workouts`,
      partitionKey: { name: 'userId', type: AttributeType.STRING },
      sortKey: { name: 'sortKey', type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
      pointInTimeRecoverySpecification: {
        pointInTimeRecoveryEnabled: true,
      },
      removalPolicy: config.removalPolicy,
    });

    this.workoutsTable.addGlobalSecondaryIndex({
      indexName: 'WorkoutDateIndex',
      partitionKey: { name: 'userId', type: AttributeType.STRING },
      sortKey: { name: 'dateSortKey', type: AttributeType.STRING },
      projectionType: ProjectionType.ALL,
    });

    this.workoutsTable.addGlobalSecondaryIndex({
      indexName: 'ProgramIndex',
      partitionKey: { name: 'userId', type: AttributeType.STRING },
      sortKey: { name: 'programSortKey', type: AttributeType.STRING },
      projectionType: ProjectionType.ALL,
    });

    this.outputTable('Users', this.usersTable, config.stackNamePrefix);
    this.outputTable('Habits', this.habitsTable, config.stackNamePrefix);
    this.outputTable('Nutrition', this.nutritionTable, config.stackNamePrefix);
    this.outputTable('Journal', this.journalTable, config.stackNamePrefix);
    this.outputTable('Workouts', this.workoutsTable, config.stackNamePrefix);
  }

  private outputTable(domainName: string, table: Table, stackNamePrefix: string): void {
    new CfnOutput(this, `Flex${domainName}TableName`, {
      value: table.tableName,
      exportName: `${stackNamePrefix}${domainName}TableName`,
    });

    new CfnOutput(this, `Flex${domainName}TableArn`, {
      value: table.tableArn,
      exportName: `${stackNamePrefix}${domainName}TableArn`,
    });
  }
}
