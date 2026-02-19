
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import File from '@/models/File';
import { DynamoDBClient, ScanCommand } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    },
});

const dynamo = DynamoDBDocumentClient.from(client);

export const dynamic = 'force-dynamic';

export async function POST() {
    console.log('DynamoDB migration route triggered');

    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (!accessKeyId || !secretAccessKey) {
        console.warn('Skipping DynamoDB migration: AWS credentials not found in environment.');
        return NextResponse.json({
            success: false,
            message: 'DynamoDB migration skipped: Missing AWS credentials. Manual import required if cloud data exists.'
        });
    }

    await dbConnect();
    try {
        // Scan the legacy DynamoDB table for file statuses
        const command = new ScanCommand({
            TableName: 'SecureSphereFileStatus',
        });

        const result = await dynamo.send(command);
        const items = result.Items || [];

        let migratedCount = 0;
        for (const item of items) {
            // Unmarshall DynamoDB item (assuming standard structure or mapping)
            const fileId = item.fileId?.S || item.id?.S;
            if (!fileId) continue;

            const fileData = {
                id: fileId,
                name: item.fileName?.S || item.name?.S || 'Unknown File',
                size: parseInt(item.fileSize?.N || item.size?.N || '0'),
                type: item.fileType?.S || item.type?.S || 'unknown',
                uploaderId: item.uploaderId?.S || 'legacy_system',
                uploaderName: item.uploaderName?.S || 'Legacy System',
                timestamp: item.timestamp?.S || new Date().toISOString(),
                status: item.status?.S?.toLowerCase() === 'deleted' ? 'deleted' : 'active',
                scanStatus: item.scanStatus?.S?.toLowerCase() || 'clean',
                organization: item.organization?.S || 'Legacy Org',
                encryptionLevel: item.encryptionLevel?.S || 'AES-256-GCM',
                watermarked: item.watermarked?.BOOL || false,
                permissions: item.permissions?.L?.map((p: any) => p.S) || []
            };

            await File.updateOne({ id: fileId }, fileData, { upsert: true });
            migratedCount++;
        }

        return NextResponse.json({
            success: true,
            message: `DynamoDB migration completed. ${migratedCount} files processed.`
        });
    } catch (error: any) {
        console.error('DynamoDB migration error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
