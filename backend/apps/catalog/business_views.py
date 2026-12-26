from django.db import transaction
from django.db.models import Prefetch
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated,AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.generics import ListAPIView,RetrieveAPIView
from .models import Business, BusinessMember, Branch, Enquiry
from .serializers import BranchSerializer,BusinessPublicSerializer

class PublicBusinessList(ListAPIView):
    permission_classes=[AllowAny]; serializer_class=BusinessPublicSerializer
    def get_queryset(self):
        qs=Business.objects.filter(status=Business.Status.APPROVED,branches__is_public=True).distinct().prefetch_related(Prefetch('branches',queryset=Branch.objects.filter(is_public=True)))
        if self.request.query_params.get('category'): qs=qs.filter(category=self.request.query_params['category'])
        if self.request.query_params.get('search'): qs=qs.filter(name__icontains=self.request.query_params['search'])
        return qs
class PublicBusinessDetail(RetrieveAPIView):
    permission_classes=[AllowAny]; serializer_class=BusinessPublicSerializer; lookup_field='slug'; queryset=Business.objects.filter(status=Business.Status.APPROVED).prefetch_related(Prefetch('branches',queryset=Branch.objects.filter(is_public=True)))
class MyBusinesses(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        businesses=Business.objects.filter(members__user=request.user).distinct().prefetch_related('branches')
        return Response([{'id':str(b.id),'name':b.name,'slug':b.slug,'category':b.category,'description':b.description,'website_url':b.website_url,'status':b.status,'is_verified':b.is_verified,'is_premium':b.is_premium,'branches':BranchSerializer(b.branches.all(),many=True).data} for b in businesses])
    @transaction.atomic
    def post(self,request):
        name=str(request.data.get('name','')).strip(); slug=str(request.data.get('slug','')).strip(); category=str(request.data.get('category','')).strip()
        if not name or not slug or not category: return Response({'detail':'Business name, unique slug and category are required.'},status=400)
        if Business.objects.filter(slug=slug).exists(): return Response({'slug':'This business URL is already in use.'},status=400)
        branch_data=request.data.get('branch') or {}
        if not isinstance(branch_data,dict): return Response({'branch':'Enter branch details as an object.'},status=400)
        business=Business.objects.create(name=name,slug=slug,category=category,description=str(request.data.get('description','')),status=Business.Status.SUBMITTED)
        BusinessMember.objects.create(business=business,user=request.user,role=BusinessMember.Role.OWNER)
        Branch.objects.create(business=business,name=str(branch_data.get('name','')),address=str(branch_data.get('address','')),locality=str(branch_data.get('locality','')),phone=str(branch_data.get('phone','')),email=str(branch_data.get('email','')),booking_url=str(branch_data.get('booking_url','')))
        return Response({'id':str(business.id),'name':business.name,'slug':business.slug,'status':business.status},status=status.HTTP_201_CREATED)
class BusinessDetail(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request,business_id):
        business=get_object_or_404(Business,members__user=request.user,pk=business_id)
        return Response({'id':str(business.id),'name':business.name,'slug':business.slug,'category':business.category,'description':business.description,'website_url':business.website_url,'status':business.status,'branches':BranchSerializer(business.branches.all(),many=True).data})
    def patch(self,request,business_id):
        business=get_object_or_404(Business,members__user=request.user,pk=business_id)
        for field in ('name','description','website_url'):
            if field in request.data: setattr(business,field,str(request.data[field]).strip())
        business.save(update_fields=['name','description','website_url','updated_at'])
        return self.get(request,business_id)
class BranchCollection(APIView):
    permission_classes=[IsAuthenticated]
    def post(self,request,business_id):
        business=get_object_or_404(Business,members__user=request.user,pk=business_id)
        serializer=BranchSerializer(data=request.data); serializer.is_valid(raise_exception=True); values=serializer.validated_data
        branch=Branch.objects.create(business=business,name=values.get('name',''),address=values.get('address',''),locality=values.get('locality',''),district=values.get('district'),phone=values.get('phone',''),email=values.get('email',''),booking_url=values.get('booking_url',''))
        return Response(BranchSerializer(branch).data,status=201)
class BranchDetail(APIView):
    permission_classes=[IsAuthenticated]
    def patch(self,request,business_id,branch_id):
        branch=get_object_or_404(Branch,business__members__user=request.user,business_id=business_id,pk=branch_id)
        serializer=BranchSerializer(branch,data=request.data,partial=True); serializer.is_valid(raise_exception=True); serializer.save(business=branch.business)
        return Response(BranchSerializer(branch).data)
    def delete(self,request,business_id,branch_id):
        branch=get_object_or_404(Branch,business__members__user=request.user,business_id=business_id,pk=branch_id); branch.delete(); return Response(status=204)
class BusinessEnquiries(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request,business_id):
        business=get_object_or_404(Business,members__user=request.user,pk=business_id)
        qs=Enquiry.objects.filter(branch__business=business).select_related('branch').order_by('-created_at')
        return Response([{'id':str(e.id),'branch':str(e.branch_id),'name':e.name,'email':e.email,'phone':e.phone,'message':e.message,'status':e.status,'created_at':e.created_at} for e in qs])
