from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Business, BusinessMember, Branch, Enquiry
from .serializers import BranchSerializer

class MyBusinesses(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        businesses=Business.objects.filter(members__user=request.user).distinct().prefetch_related('branches')
        return Response([{'id':str(b.id),'name':b.name,'slug':b.slug,'category':b.category,'status':b.status,'is_verified':b.is_verified,'is_premium':b.is_premium,'branches':BranchSerializer(b.branches.all(),many=True).data} for b in businesses])
    @transaction.atomic
    def post(self,request):
        name=str(request.data.get('name','')).strip(); slug=str(request.data.get('slug','')).strip(); category=str(request.data.get('category','')).strip()
        if not name or not slug or not category: return Response({'detail':'Business name, unique slug and category are required.'},status=400)
        if Business.objects.filter(slug=slug).exists(): return Response({'slug':'This business URL is already in use.'},status=400)
        branch_data=request.data.get('branch') or {}
        business=Business.objects.create(name=name,slug=slug,category=category,description=str(request.data.get('description','')),status=Business.Status.SUBMITTED)
        BusinessMember.objects.create(business=business,user=request.user,role=BusinessMember.Role.OWNER)
        Branch.objects.create(business=business,name=str(branch_data.get('name','')),address=str(branch_data.get('address','')),locality=str(branch_data.get('locality','')),phone=str(branch_data.get('phone','')),email=str(branch_data.get('email','')),booking_url=str(branch_data.get('booking_url','')))
        return Response({'id':str(business.id),'name':business.name,'slug':business.slug,'status':business.status},status=status.HTTP_201_CREATED)

class BranchCollection(APIView):
    permission_classes=[IsAuthenticated]
    def post(self,request,business_id):
        business=get_object_or_404(Business,members__user=request.user,pk=business_id)
        serializer=BranchSerializer(data={**request.data,'business_name':business.name})
        serializer.is_valid(raise_exception=True)
        branch=Branch.objects.create(business=business,name=serializer.validated_data.get('name',''),address=serializer.validated_data.get('address',''),locality=serializer.validated_data.get('locality',''),district=serializer.validated_data.get('district'),phone=serializer.validated_data.get('phone',''),email=serializer.validated_data.get('email',''),booking_url=serializer.validated_data.get('booking_url',''))
        return Response(BranchSerializer(branch).data,status=201)

class BusinessEnquiries(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request,business_id):
        business=get_object_or_404(Business,members__user=request.user,pk=business_id)
        qs=Enquiry.objects.filter(branch__business=business).select_related('branch').order_by('-created_at')
        return Response([{'id':str(e.id),'branch':str(e.branch_id),'name':e.name,'email':e.email,'phone':e.phone,'message':e.message,'status':e.status,'created_at':e.created_at} for e in qs])
