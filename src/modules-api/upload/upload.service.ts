import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import { v2 as Cloudinary } from 'cloudinary';
import type { UploadApiResponse } from 'cloudinary';

@Injectable()
export class UploadService {
  constructor(
    @Inject('CLOUDINARY')
    private readonly cloudinary: typeof Cloudinary,
  ) {}

  async uploadImage(
    file: Express.Multer.File,
    userId: number,
    folder = 'uploads',
  ) {
    console.log('folder', folder);
    
    if (!file) {
      throw new BadRequestException('File is required');
    }

    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      this.cloudinary.uploader
        .upload_stream(
          {
            folder,
            public_id: `user_${userId}_${Date.now()}`,
            resource_type: 'image',
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result as UploadApiResponse);
          },
        )
        .end(file.buffer);
    });

    return {
      publicId: result.public_id,
      url: result.secure_url,
    };
  }
}
