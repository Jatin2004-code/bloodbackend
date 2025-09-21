import React, { useState, useRef } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

import Input from '../../../components/ui/Input';

const DocumentVerificationStep = ({ formData, updateFormData, errors }) => {
  const [uploadStatus, setUploadStatus] = useState({});
  const fileInputRefs = useRef({});

  const documentTypes = [
    { value: 'aadhar', label: 'Aadhar Card', required: true },
    { value: 'pan', label: 'PAN Card', required: true },
    { value: 'driving_license', label: 'Driving License', required: false },
    { value: 'passport', label: 'Passport', required: false },
    { value: 'voter_id', label: 'Voter ID', required: false }
  ];

  const handleFileUpload = (docType, file) => {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!validTypes?.includes(file?.type)) {
      alert('Please upload a valid file (JPEG, PNG, or PDF)');
      return;
    }

    // Validate file size (max 10MB)
    if (file?.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }

    setUploadStatus(prev => ({ ...prev, [docType]: 'uploading' }));

    // Simulate upload process
    setTimeout(() => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const documents = { ...formData?.documents } || {};
        documents[docType] = {
          file: e?.target?.result,
          fileName: file?.name,
          fileType: file?.type,
          uploadDate: new Date()?.toISOString()
        };
        
        updateFormData({ documents });
        setUploadStatus(prev => ({ ...prev, [docType]: 'completed' }));
      };
      reader?.readAsDataURL(file);
    }, 2000);
  };

  const removeDocument = (docType) => {
    const documents = { ...formData?.documents } || {};
    delete documents?.[docType];
    updateFormData({ documents });
    setUploadStatus(prev => ({ ...prev, [docType]: null }));
    
    if (fileInputRefs?.current?.[docType]) {
      fileInputRefs.current[docType].value = '';
    }
  };

  const getStatusIcon = (docType) => {
    const status = uploadStatus?.[docType];
    const hasDocument = formData?.documents?.[docType];

    if (status === 'uploading') return <Icon name="Loader2" size={16} className="text-blue-600 animate-spin" />;
    if (status === 'completed' || hasDocument) return <Icon name="CheckCircle" size={16} className="text-success" />;
    return <Icon name="Upload" size={16} className="text-gray-400" />;
  };

  const getStatusText = (docType) => {
    const status = uploadStatus?.[docType];
    const hasDocument = formData?.documents?.[docType];

    if (status === 'uploading') return 'Uploading...';
    if (status === 'completed' || hasDocument) return 'Uploaded';
    return 'Upload';
  };

  return (
    <div className="bg-white rounded-lg shadow-card border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Document Verification</h3>
        <p className="text-gray-600">Upload your identity documents for KYC verification.</p>
      </div>
      <div className="space-y-6">
        {/* Document Upload Section */}
        <div className="space-y-4">
          {documentTypes?.map((docType) => {
            const hasDocument = formData?.documents?.[docType];
            const status = uploadStatus?.[docType?.value];
            
            return (
              <div key={docType?.value} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium text-gray-900">{docType?.label}</h4>
                    {docType?.required && (
                      <span className="text-xs bg-error text-white px-2 py-0.5 rounded-full">Required</span>
                    )}
                  </div>
                  {getStatusIcon(docType?.value)}
                </div>
                {!hasDocument ? (
                  <div className="space-y-3">
                    <input
                      ref={el => fileInputRefs.current[docType.value] = el}
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => {
                        if (e?.target?.files?.[0]) {
                          handleFileUpload(docType?.value, e?.target?.files?.[0]);
                        }
                      }}
                      className="hidden"
                    />
                    
                    <div className="flex items-center space-x-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRefs?.current?.[docType?.value]?.click()}
                        disabled={status === 'uploading'}
                        iconName="Upload"
                        iconPosition="left"
                      >
                        {getStatusText(docType?.value)}
                      </Button>
                      
                      <span className="text-sm text-gray-500">
                        JPEG, PNG, or PDF (Max 10MB)
                      </span>
                    </div>

                    {status === 'uploading' && (
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="flex items-center space-x-3">
                      <Icon name="FileText" size={16} className="text-green-600" />
                      <div>
                        <p className="text-sm font-medium text-green-900">
                          {hasDocument?.fileName}
                        </p>
                        <p className="text-xs text-green-600">
                          Uploaded on {new Date(hasDocument.uploadDate)?.toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeDocument(docType?.value)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Icon name="Trash2" size={16} />
                    </Button>
                  </div>
                )}
                {errors?.documents?.[docType?.value] && (
                  <p className="mt-2 text-sm text-error">{errors?.documents?.[docType?.value]}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Document Number Fields */}
        <div className="border-t border-gray-200 pt-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Document Details</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Aadhar Number"
              type="text"
              placeholder="1234 5678 9012"
              value={formData?.aadharNumber || ''}
              onChange={(e) => updateFormData({ aadharNumber: e?.target?.value })}
              error={errors?.aadharNumber}
              pattern="[0-9]{4} [0-9]{4} [0-9]{4}"
              maxLength="14"
              required
              className="mb-4"
            />

            <Input
              label="PAN Number"
              type="text"
              placeholder="ABCDE1234F"
              value={formData?.panNumber || ''}
              onChange={(e) => updateFormData({ panNumber: e?.target?.value?.toUpperCase() })}
              error={errors?.panNumber}
              pattern="[A-Z]{5}[0-9]{4}[A-Z]{1}"
              maxLength="10"
              required
              className="mb-4"
            />
          </div>
        </div>

        {/* Verification Status */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Icon name="Clock" size={20} className="text-yellow-600 mt-0.5" />
            <div>
              <h5 className="font-medium text-yellow-900 mb-2">Verification Process</h5>
              <p className="text-sm text-yellow-800 mb-3">
                Your documents will be verified by our admin team within 24-48 hours. You'll receive 
                an email notification once the verification is complete.
              </p>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Icon name="CheckCircle" size={16} className="text-yellow-600" />
                  <span className="text-sm text-yellow-800">Documents uploaded</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Icon name="Clock" size={16} className="text-yellow-600" />
                  <span className="text-sm text-yellow-800">Pending admin verification</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Icon name="Circle" size={16} className="text-gray-400" />
                  <span className="text-sm text-gray-500">Account activation</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Icon name="Shield" size={20} className="text-gray-600 mt-0.5" />
            <div>
              <h5 className="font-medium text-gray-900 mb-2">Document Security</h5>
              <p className="text-sm text-gray-600">
                All uploaded documents are encrypted and stored securely. They are used only for 
                identity verification purposes and are not shared with third parties. You can 
                request deletion of your documents at any time by contacting our support team.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentVerificationStep;